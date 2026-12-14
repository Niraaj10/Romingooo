import { prisma, type Prisma } from "@trips/db";
import { GeneratedItinerary, ITINERARY_STYLES, PlannerInput, type ItineraryStyle, type PlannerJobData } from "@trips/shared";
import type { Job } from "bullmq";
import { env } from "../env";
import { logger } from "../lib/logger";
import { createLlmProvider } from "../llm";
import { verifyAndEnrich, type EnrichedItinerary } from "../places/enrich";
import { createPlaceLookup } from "../places/lookup";

const llm = createLlmProvider();
const places = createPlaceLookup();

async function generateOne(input: PlannerInput, style: ItineraryStyle): Promise<EnrichedItinerary> {
  const raw = await llm.generateItinerary(input, style);
  const parsed = GeneratedItinerary.parse(raw); // untrusted output: validate before use
  if (parsed.style !== style) throw new Error(`Model returned style ${parsed.style}, expected ${style}`);
  if (parsed.days.length !== input.days) throw new Error(`Model returned ${parsed.days.length} days, expected ${input.days}`);
  return verifyAndEnrich(parsed, input.destination, places);
}

const itineraryData = (userId: string, requestId: string, destination: string, it: EnrichedItinerary): Prisma.ItineraryCreateInput => ({
  owner: { connect: { id: userId } },
  plannerRequest: { connect: { id: requestId } },
  source: "AI",
  style: it.style,
  title: it.title,
  summary: it.summary,
  destination,
  daysCount: it.days.length,
  totalCostMinInr: it.totalCostMinInr,
  totalCostMaxInr: it.totalCostMaxInr,
  days: {
    create: it.days.map((d) => ({
      dayNumber: d.dayNumber,
      title: d.title,
      stops: {
        create: d.stops.map((s, position) => ({
          placeId: s.placeId,
          name: s.name,
          lat: s.lat,
          lng: s.lng,
          verified: s.verified,
          startTime: s.startTime,
          durationMin: s.durationMin,
          costEstimateInr: s.costEstimateInr,
          distanceKmFromPrev: s.distanceKmFromPrev,
          travelMinFromPrev: s.travelMinFromPrev,
          notes: s.notes,
          position,
        })),
      },
    })),
  },
});

/** Reuses plans from an earlier DONE request with the same cache key, if one is recent enough (FR-AI-11). */
async function copyFromCache(request: { id: string; userId: string; cacheKey: string | null }): Promise<boolean> {
  if (!request.cacheKey || env.PLANNER_CACHE_DAYS === 0) return false;
  const since = new Date(Date.now() - env.PLANNER_CACHE_DAYS * 86_400_000);
  const source = await prisma.plannerRequest.findFirst({
    where: { cacheKey: request.cacheKey, status: "DONE", id: { not: request.id }, updatedAt: { gte: since } },
    orderBy: { updatedAt: "desc" },
    include: { itineraries: { include: { days: { orderBy: { dayNumber: "asc" }, include: { stops: { orderBy: { position: "asc" } } } } } } },
  });
  if (!source || source.itineraries.length < ITINERARY_STYLES.length) return false;

  await prisma.$transaction(async (tx) => {
    for (const it of source.itineraries) {
      await tx.itinerary.create({
        data: {
          ownerUserId: request.userId,
          plannerRequestId: request.id,
          source: "AI",
          style: it.style,
          title: it.title,
          summary: it.summary,
          destination: it.destination,
          daysCount: it.daysCount,
          totalCostMinInr: it.totalCostMinInr,
          totalCostMaxInr: it.totalCostMaxInr,
          days: {
            create: it.days.map((d) => ({
              dayNumber: d.dayNumber,
              title: d.title,
              notes: d.notes,
              stops: {
                create: d.stops.map((s) => ({
                  placeId: s.placeId, name: s.name, lat: s.lat, lng: s.lng, verified: s.verified, startTime: s.startTime,
                  durationMin: s.durationMin, costEstimateInr: s.costEstimateInr, distanceKmFromPrev: s.distanceKmFromPrev,
                  travelMinFromPrev: s.travelMinFromPrev, notes: s.notes, position: s.position,
                })),
              },
            })),
          },
        },
      });
    }
    await tx.plannerRequest.update({ where: { id: request.id }, data: { status: "DONE" } });
  });
  return true;
}

/**
 * Generates three itineraries (budget, balanced, comfort) in parallel and saves them.
 * Safe to retry: it removes any itineraries from an earlier attempt first.
 */
export async function generateItineraries(job: Job<PlannerJobData>): Promise<void> {
  const { requestId } = job.data;
  const request = await prisma.plannerRequest.findUniqueOrThrow({ where: { id: requestId } });
  const input = PlannerInput.parse(request.preferences);

  await prisma.plannerRequest.update({ where: { id: requestId }, data: { status: "RUNNING", error: null } });
  await prisma.itinerary.deleteMany({ where: { plannerRequestId: requestId } });

  if (await copyFromCache(request)) {
    logger.info({ requestId }, "planner result reused from cache");
    return;
  }

  const results = await Promise.allSettled(ITINERARY_STYLES.map((style) => generateOne(input, style)));
  const good = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  for (const r of results) if (r.status === "rejected") logger.warn({ requestId, reason: String(r.reason) }, "one style failed");

  // Require all three so the traveller always gets a real comparison; BullMQ retries otherwise.
  if (good.length < ITINERARY_STYLES.length) {
    throw new Error(`Only ${good.length} of ${ITINERARY_STYLES.length} itineraries were valid`);
  }

  await prisma.$transaction(async (tx) => {
    for (const it of good) await tx.itinerary.create({ data: itineraryData(request.userId, requestId, input.destination, it) });
    await tx.plannerRequest.update({ where: { id: requestId }, data: { status: "DONE" } });
  });
}
