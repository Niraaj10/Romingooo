import { prisma, type Prisma } from "@trips/db";
import { plannerCacheKey, PlannerInput, type MixInput } from "@trips/shared";
import { logger } from "../../lib/logger";
import { plannerQueue } from "../../lib/queue";
import { AppError } from "../../middleware/errors";
import { estimateTotals, itineraryInclude } from "../itineraries/repository";
import { PUBLIC_STATUSES } from "../trips/repository";

const plannerRequestInclude = {
  itineraries: {
    orderBy: { createdAt: "asc" },
    include: itineraryInclude,
  },
} satisfies Prisma.PlannerRequestInclude;

type OwnedPlannerRequest = Prisma.PlannerRequestGetPayload<{ include: typeof plannerRequestInclude }>;

/**
 * Uniform error boundary for AI planner service operations:
 * - Re-throws domain AppErrors untouched.
 * - Maps Prisma not-found (P2025) and unique conflicts (P2002) cleanly.
 * - Logs unexpected infrastructure errors without leaking internals.
 */
function handleServiceError(error: unknown, context: string): never {
  if (error instanceof AppError) {
    throw error;
  }
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: string }).code;
    if (code === "P2025") {
      throw new AppError(404, "Requested planner request or itinerary was not found", "not_found");
    }
    if (code === "P2002") {
      throw new AppError(409, "A planner request conflict occurred", "conflict");
    }
  }
  logger.error({ err: error, context }, "plannerService unexpected failure");
  throw new AppError(500, "Planner service error", "internal_error");
}

/**
 * Ownership guard helper: fetches a PlannerRequest with its generated itineraries
 * and verifies that it belongs to the authenticated user.
 */
async function ownedRequestOrThrow(userId: string, id: string): Promise<OwnedPlannerRequest> {
  const request = await prisma.plannerRequest.findUnique({
    where: { id },
    include: plannerRequestInclude,
  });
  if (!request) {
    throw new AppError(404, "Request not found", "not_found");
  }
  if (request.userId !== userId) {
    throw new AppError(403, "Not your request", "forbidden");
  }
  return request;
}

export const plannerService = {
  /**
   * Persists a new AI planner request in QUEUED status and pushes a background
   * job onto BullMQ so the HTTP API responds immediately with 202 Accepted while
   * the worker executes LLM generation and place verification (FR-AI-2, FR-AI-11).
   * Marks the DB record as FAILED if Redis queue enqueueing fails so the user
   * does not get stuck polling a permanently queued request.
   */
  async createRequest(userId: string, input: PlannerInput) {
    try {
      const request = await prisma.plannerRequest.create({
        data: {
          userId,
          preferences: input as unknown as Prisma.InputJsonValue,
          cacheKey: plannerCacheKey(input),
          status: "QUEUED",
        },
      });

      try {
        await plannerQueue.add("generate", { requestId: request.id }, { jobId: request.id });
      } catch (queueError) {
        await prisma.plannerRequest
          .update({
            where: { id: request.id },
            data: { status: "FAILED", errorMessage: "Failed to enqueue generation job" },
          })
          .catch(() => {});
        throw queueError;
      }

      return { requestId: request.id, status: request.status };
    } catch (error) {
      handleServiceError(error, "plannerService.createRequest");
    }
  },

  /**
   * Lists the authenticated user's 20 most recent AI planner requests with
   * status and extracted target destination for dashboard history.
   */
  async listMine(userId: string) {
    try {
      const rows = await prisma.plannerRequest.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
      });

      return rows.map((r) => ({
        id: r.id,
        status: r.status,
        createdAt: r.createdAt,
        destination: (r.preferences as { destination?: string }).destination ?? null,
      }));
    } catch (error) {
      handleServiceError(error, "plannerService.listMine");
    }
  },

  /**
   * Polling endpoint for a single planner request (FR-AI-10).
   * Returns current status, generated itineraries once completed, and up to 5
   * live creator trips matching the requested destination when status is DONE.
   */
  async getRequest(userId: string, requestId: string) {
    try {
      const request = await ownedRequestOrThrow(userId, requestId);
      let matchingTrips: unknown[] = [];

      if (request.status === "DONE") {
        const { destination } = request.preferences as { destination: string };
        matchingTrips = await prisma.trip.findMany({
          where: {
            status: { in: PUBLIC_STATUSES },
            endDate: { gte: new Date() },
            destination: { contains: destination, mode: "insensitive" },
          },
          orderBy: { startDate: "asc" },
          take: 5,
          select: {
            id: true,
            slug: true,
            title: true,
            destination: true,
            startDate: true,
            endDate: true,
            pricePerSlotInr: true,
            slotsLeft: true,
          },
        });
      }

      return { ...request, matchingTrips };
    } catch (error) {
      handleServiceError(error, "plannerService.getRequest");
    }
  },

  /**
   * Combines selected days from any of the AI-generated plans in a completed
   * planner request into a brand-new CUSTOM itinerary owned by the user (FR-AI-5).
   * Renumbers selected days continuously (1..n) and recalculates INR cost bounds.
   */
  async mix(userId: string, requestId: string, input: MixInput) {
    try {
      const request = await ownedRequestOrThrow(userId, requestId);
      if (request.status !== "DONE") {
        throw new AppError(409, "The plans are not ready yet", "not_ready");
      }

      const { destination } = PlannerInput.parse(request.preferences);

      const days = input.days.map((pick, index) => {
        const itinerary = request.itineraries.find((i) => i.id === pick.itineraryId);
        const day = itinerary?.days.find((d) => d.dayNumber === pick.dayNumber);
        if (!itinerary || !day) {
          throw new AppError(400, "Pick days from this request's plans", "invalid_pick");
        }
        return {
          dayNumber: index + 1,
          title: day.title,
          notes: day.notes,
          stops: day.stops,
        };
      });

      const totals = estimateTotals(days);

      const createdId = await prisma.$transaction(async (tx) => {
        const created = await tx.itinerary.create({
          data: {
            ownerUserId: userId,
            source: "CUSTOM",
            title: input.title ?? `My plan for ${destination}`,
            destination,
            daysCount: days.length,
            totalCostMinInr: totals?.min,
            totalCostMaxInr: totals?.max,
            days: {
              create: days.map((d) => ({
                dayNumber: d.dayNumber,
                title: d.title,
                notes: d.notes,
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
          },
        });
        return created.id;
      });

      return await prisma.itinerary.findUniqueOrThrow({
        where: { id: createdId },
        include: itineraryInclude,
      });
    } catch (error) {
      handleServiceError(error, "plannerService.mix");
    }
  },
};