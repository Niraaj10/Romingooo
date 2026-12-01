import type { Prisma } from "@trips/db";
import type { DayInput } from "@trips/shared";

/**
 * Standard Prisma include shape for fetching a full itinerary with days
 * sorted chronologically and stops ordered by their position index.
 */
export const itineraryInclude = {
  days: {
    orderBy: { dayNumber: "asc" },
    include: { stops: { orderBy: { position: "asc" } } },
  },
} satisfies Prisma.ItineraryInclude;

export type ItineraryFull = Prisma.ItineraryGetPayload<{ include: typeof itineraryInclude }>;

/**
 * Replaces all days and stops of an itinerary inside an active transaction.
 * Days are sorted by dayNumber and renumbered continuously (1..n) regardless
 * of gaps or ordering in the client payload.
 */
export async function replaceDays(
  tx: Prisma.TransactionClient,
  itineraryId: string,
  days: DayInput[],
): Promise<void> {
  await tx.itineraryDay.deleteMany({ where: { itineraryId } });
  const sorted = [...days].sort((a, b) => a.dayNumber - b.dayNumber);

  for (let index = 0; index < sorted.length; index++) {
    const day = sorted[index]!;
    await tx.itineraryDay.create({
      data: {
        itineraryId,
        dayNumber: index + 1,
        title: day.title,
        notes: day.notes,
        stops: {
          create: day.stops.map((s, position) => ({
            name: s.name,
            lat: s.lat,
            lng: s.lng,
            startTime: s.startTime,
            durationMin: s.durationMin,
            costEstimateInr: s.costEstimateInr,
            notes: s.notes,
            position,
          })),
        },
      },
    });
  }
}
/**
 * Computes an estimated INR cost band (+/- 10%) from individual stop estimates.
 * Uses integer arithmetic to avoid floating-point precision artifacts (e.g., 3000 * 1.1).
 * Returns null when no positive stop estimates are provided.
 */
export function estimateTotals(
  days: { stops: { costEstimateInr?: number | null }[] }[],
): { min: number; max: number } | null {
  const sum = days.reduce(
    (acc, d) => acc + d.stops.reduce((a, s) => a + (s.costEstimateInr ?? 0), 0),
    0,
  );
  if (sum <= 0) return null;

  return {
    min: Math.floor((sum * 9) / 10),
    max: Math.ceil((sum * 11) / 10),
  };
}

/**
 * Deep-clones an existing itinerary (including all days and stops) into a new
 * CUSTOM itinerary owned by the specified user so they can edit it independently.
 */
export async function cloneItinerary(
  tx: Prisma.TransactionClient,
  source: ItineraryFull,
  ownerUserId: string,
  title?: string,
): Promise<string> {
  const created = await tx.itinerary.create({
    data: {
      ownerUserId,
      source: "CUSTOM",
      style: source.style,
      title: title ?? source.title,
      summary: source.summary,
      destination: source.destination,
      daysCount: source.daysCount,
      totalCostMinInr: source.totalCostMinInr,
      totalCostMaxInr: source.totalCostMaxInr,
      days: {
        create: source.days.map((d) => ({
          dayNumber: d.dayNumber,
          title: d.title,
          notes: d.notes,
          stops: {
            create: d.stops.map((s) => ({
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
              position: s.position,
            })),
          },
        })),
      },
    },
  });
  return created.id;
}

/**
 * Strips internal foreign-key identifiers (ownerUserId, plannerRequestId, tripId)
 * before returning an itinerary on public or link-shared endpoints.
 */
export function toPublicItinerary<
  T extends { ownerUserId?: unknown; plannerRequestId?: unknown; tripId?: unknown },
>(itinerary: T): Omit<T, "ownerUserId" | "plannerRequestId" | "tripId"> {
  const { ownerUserId: _o, plannerRequestId: _p, tripId: _t, ...rest } = itinerary;
  return rest;
}