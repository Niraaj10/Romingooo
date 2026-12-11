import { prisma } from "@trips/db";
import type { ItineraryEditInput } from "@trips/shared";
import { logger } from "../../lib/logger";
import { AppError } from "../../middleware/errors";
import { PUBLIC_STATUSES } from "../trips/repository";
import { estimateTotals, itineraryInclude, replaceDays } from "./repository";

/**
 * Uniform error boundary for itinerary service operations:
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
      throw new AppError(404, "Requested itinerary was not found", "not_found");
    }
    if (code === "P2002") {
      throw new AppError(409, "An itinerary conflict occurred", "conflict");
    }
  }
  logger.error({ err: error, context }, "itinerariesService unexpected failure");
  throw new AppError(500, "Itineraries service error", "internal_error");
}

export const itinerariesService = {
  /**
   * Lists all saved CUSTOM itineraries owned by the authenticated user,
   * ordered by most recently updated/created first.
   */
  async listMine(userId: string) {
    try {
      return await prisma.itinerary.findMany({
        where: {
          ownerUserId: userId,
          source: "CUSTOM",
        },
        orderBy: { createdAt: "desc" },
        include: itineraryInclude,
      });
    } catch (error) {
      handleServiceError(error, "itinerariesService.listMine");
    }
  },

    /**
   * Permanently deletes a user-owned AI or CUSTOM itinerary from the database.
   * Rejects deletion if the itinerary belongs to another user (404) or is a
   * CREATOR itinerary attached to a trip (403).
   */
    async remove(userId: string, id: string) {
      try {
        const existing = await prisma.itinerary.findFirst({
          where: { id, ownerUserId: userId },
          select: { id: true, source: true },
        });
  
        if (!existing) {
          throw new AppError(404, "Itinerary not found", "not_found");
        }
        if (existing.source === "CREATOR") {
          throw new AppError(403, "Creator plans cannot be deleted here", "forbidden");
        }
  
        await prisma.$transaction(async (tx) => {
          await tx.stop.deleteMany({
            where: { day: { itineraryId: id } },
          });
          await tx.itineraryDay.deleteMany({
            where: { itineraryId: id },
          });
          await tx.itinerary.delete({
            where: { id },
          });
        });
      } catch (error) {
        handleServiceError(error, "itinerariesService.remove");
      }
    },
  

  /**
   * Fetches a full itinerary by ID with visibility enforcement:
   * - Signed-in owners can always view their own AI or CUSTOM itineraries.
   * - Any viewer (authenticated or anonymous) can view a CREATOR itinerary
   *   attached to a PUBLISHED or SOLD_OUT trip.
   * - Private or draft itineraries return 404 to prevent ID enumeration.
   */
  async getForViewer(viewerId: string | undefined, id: string) {
    try {
      const itinerary = await prisma.itinerary.findUnique({
        where: { id },
        include: {
          ...itineraryInclude,
          trip: { select: { status: true, slug: true } },
        },
      });

      if (!itinerary) {
        throw new AppError(404, "Itinerary not found", "not_found");
      }

      const isOwner = viewerId !== undefined && itinerary.ownerUserId === viewerId;
      const isPublicCreatorPlan =
        itinerary.source === "CREATOR" &&
        itinerary.trip !== null &&
        PUBLIC_STATUSES.includes(itinerary.trip.status);

      if (!isOwner && !isPublicCreatorPlan) {
        throw new AppError(404, "Itinerary not found", "not_found");
      }

      return itinerary;
    } catch (error) {
      handleServiceError(error, "itinerariesService.getForViewer");
    }
  },

  /**
   * Replaces days, stops, title, summary, and recalculated cost estimates for a
   * user-owned itinerary (FR-AI-6).
   * Rejects edits if source is "CREATOR" (must be edited via PUT /trips/:id/itinerary).
   */
  async edit(userId: string, id: string, input: ItineraryEditInput) {
    try {
      const existing = await prisma.itinerary.findFirst({
        where: { id, ownerUserId: userId },
      });

      if (!existing) {
        throw new AppError(404, "Itinerary not found", "not_found");
      }
      if (existing.source === "CREATOR") {
        throw new AppError(403, "Edit creator plans through the trip", "forbidden");
      }

      const totals = estimateTotals(input.days);

      await prisma.$transaction(async (tx) => {
        await replaceDays(tx, id, input.days);
        await tx.itinerary.update({
          where: { id },
          data: {
            title: input.title ?? existing.title,
            summary: input.summary ?? existing.summary,
            daysCount: input.days.length,
            totalCostMinInr: totals?.min ?? existing.totalCostMinInr,
            totalCostMaxInr: totals?.max ?? existing.totalCostMaxInr,
          },
        });
      });

      return await prisma.itinerary.findUniqueOrThrow({
        where: { id },
        include: itineraryInclude,
      });
    } catch (error) {
      handleServiceError(error, "itinerariesService.edit");
    }
  },
};
