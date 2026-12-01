import { prisma, type Prisma } from "@trips/db";
import type { GuideCreateInput, GuideUpdateInput } from "@trips/shared";
import { logger } from "../../lib/logger";
import { randomToken } from "../../lib/tokens";
import { AppError } from "../../middleware/errors";
import { cloneItinerary, itineraryInclude, toPublicItinerary } from "../itineraries/repository";
import { PUBLIC_STATUSES } from "../trips/repository";

const guideInclude = {
  itinerary: { include: itineraryInclude },
} satisfies Prisma.GuideInclude;

type OwnedGuide = Prisma.GuideGetPayload<{ include: typeof guideInclude }>;

/**
 * Uniform error boundary for guide service operations:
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
      throw new AppError(404, "Requested guide or itinerary was not found", "not_found");
    }
    if (code === "P2002") {
      throw new AppError(409, "A guide with this unique value already exists", "conflict");
    }
  }
  logger.error({ err: error, context }, "guidesService unexpected failure");
  throw new AppError(500, "Guides service error", "internal_error");
}

/**
 * Ownership guard helper: fetches a guide by ID only if it belongs to the
 * authenticated user, throwing 404 Not Found otherwise so private IDs are not leaked.
 */
async function ownedGuideOrThrow(userId: string, id: string): Promise<OwnedGuide> {
  const guide = await prisma.guide.findFirst({
    where: { id, userId },
    include: guideInclude,
  });
  if (!guide) {
    throw new AppError(404, "Guide not found", "not_found");
  }
  return guide;
}

export const guidesService = {
  /**
   * Saves an itinerary as a personal guide (FR-GUIDE-1).
   * - If the user already owns the itinerary, reuses it (idempotent if already saved).
   * - If it belongs to a published creator trip, clones the itinerary first so the
   *   traveller can customize their own independent copy (FR-GUIDE-5, FR-GUIDE-6).
   */
  async create(userId: string, input: GuideCreateInput) {
    try {
      const itinerary = await prisma.itinerary.findUnique({
        where: { id: input.itineraryId },
        include: {
          ...itineraryInclude,
          trip: { select: { status: true } },
        },
      });

      if (!itinerary) {
        throw new AppError(404, "Itinerary not found", "not_found");
      }

      // Case 1: Itinerary is already owned by the signed-in user
      if (itinerary.ownerUserId === userId) {
        const existing = await prisma.guide.findFirst({
          where: { userId, itineraryId: itinerary.id },
          include: guideInclude,
        });
        if (existing) {
          return { guide: existing, created: false };
        }

        const guide = await prisma.guide.create({
          data: {
            userId,
            itineraryId: itinerary.id,
            title: input.title ?? itinerary.title,
          },
          include: guideInclude,
        });
        return { guide, created: true };
      }

      // Case 2: Itinerary belongs to a public creator trip -> clone before saving
      const isPublicCreatorPlan =
        itinerary.source === "CREATOR" &&
        itinerary.trip !== null &&
        PUBLIC_STATUSES.includes(itinerary.trip.status);

      if (!isPublicCreatorPlan) {
        throw new AppError(404, "Itinerary not found", "not_found");
      }

      const guide = await prisma.$transaction(async (tx) => {
        const copyId = await cloneItinerary(tx, itinerary, userId, input.title);
        return tx.guide.create({
          data: {
            userId,
            itineraryId: copyId,
            title: input.title ?? itinerary.title,
          },
          include: guideInclude,
        });
      });

      return { guide, created: true };
    } catch (error) {
      handleServiceError(error, "guidesService.create");
    }
  },

  /**
   * Lists all saved guides belonging to the authenticated user, ordered by most
   * recently updated, flattened with key itinerary summary metadata.
   */
  async list(userId: string) {
    try {
      const guides = await prisma.guide.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        include: {
          itinerary: {
            select: {
              destination: true,
              daysCount: true,
              totalCostMinInr: true,
              totalCostMaxInr: true,
            },
          },
        },
      });

      return guides.map((g) => ({
        id: g.id,
        title: g.title,
        visibility: g.visibility,
        updatedAt: g.updatedAt,
        ...g.itinerary,
      }));
    } catch (error) {
      handleServiceError(error, "guidesService.list");
    }
  },

  /**
   * Retrieves a single guide with its full day-by-day itinerary and stops
   * for the authenticated owner.
   */
  async get(userId: string, id: string): Promise<OwnedGuide> {
    try {
      return await ownedGuideOrThrow(userId, id);
    } catch (error) {
      handleServiceError(error, "guidesService.get");
    }
  },

  /**
   * Updates a guide's title or sharing visibility (FR-GUIDE-3).
   * - Switching visibility to "LINK" generates a shareToken if none exists.
   * - Switching visibility back to "PRIVATE" clears shareToken, revoking the old link.
   */
  async update(userId: string, id: string, input: GuideUpdateInput): Promise<OwnedGuide> {
    try {
      const guide = await ownedGuideOrThrow(userId, id);

      const shareToken =
        input.visibility === "LINK"
          ? (guide.shareToken ?? randomToken(18))
          : input.visibility === "PRIVATE"
            ? null
            : guide.shareToken;

      return await prisma.guide.update({
        where: { id },
        data: {
          title: input.title ?? guide.title,
          visibility: input.visibility ?? guide.visibility,
          shareToken,
        },
        include: guideInclude,
      });
    } catch (error) {
      handleServiceError(error, "guidesService.update");
    }
  },

  /**
   * Permanently deletes a user's saved guide record.
   */
  async remove(userId: string, id: string): Promise<void> {
    try {
      await ownedGuideOrThrow(userId, id);
      await prisma.guide.delete({ where: { id } });
    } catch (error) {
      handleServiceError(error, "guidesService.remove");
    }
  },

  /**
   * Public read-only view of a link-shared guide via its shareToken.
   * Strips owner metadata via toPublicItinerary so user IDs remain private.
   */
  async getShared(token: string) {
    try {
      const guide = await prisma.guide.findFirst({
        where: { shareToken: token, visibility: "LINK" },
        include: guideInclude,
      });

      if (!guide) {
        throw new AppError(404, "Guide not found", "not_found");
      }

      return {
        title: guide.title,
        itinerary: toPublicItinerary(guide.itinerary),
      };
    } catch (error) {
      handleServiceError(error, "guidesService.getShared");
    }
  },
};