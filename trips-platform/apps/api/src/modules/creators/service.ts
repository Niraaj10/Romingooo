import { prisma, Prisma } from "@trips/db";
import type { CreatorApplicationInput } from "@trips/shared";
import { logger } from "../../lib/logger";
import { AppError } from "../../middleware/errors";

/**
 * Uniform error boundary for creator service operations:
 * - Re-throws domain AppErrors untouched.
 * - Maps Prisma unique constraint violations (P2002) to 409 handle_taken.
 * - Logs unexpected infrastructure errors without leaking internals.
 */
function handleServiceError(error: unknown, context: string): never {
  if (error instanceof AppError) {
    throw error;
  }
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: string }).code;
    if (code === "P2002") {
      throw new AppError(409, "This creator handle is already taken", "handle_taken");
    }
  }
  logger.error({ err: error, context }, "creatorsService unexpected failure");
  throw new AppError(500, "Creator service error", "internal_error");
}

export const creatorsService = {
  /**
   * Submits a new creator application or updates a previously rejected one
   * back to PENDING status (FR-CRE-1), while granting immediate CREATOR
   * role access so they can draft/publish trips right away.
   */
  async apply(userId: string, input: CreatorApplicationInput) {
    try {
      const existing = await prisma.creatorProfile.findUnique({
        where: { userId },
      });

      if (existing) {
        if (existing.status === "PENDING") {
          throw new AppError(409, "You already have a creator application under review", "already_applied");
        }
        if (existing.status === "APPROVED") {
          throw new AppError(409, "You are already an approved creator", "already_approved");
        }
      }

      // Ensure the requested handle isn't claimed by another user
      const handleOwner = await prisma.creatorProfile.findUnique({
        where: { handle: input.handle },
        select: { userId: true },
      });
      if (handleOwner && handleOwner.userId !== userId) {
        throw new AppError(409, "This creator handle is already taken", "handle_taken");
      }

      const data = {
        handle: input.handle,
        bio: input.bio ?? null,
        socialLinks: input.socialLinks ? (input.socialLinks as Prisma.InputJsonValue) : Prisma.JsonNull,
        followers: input.followers ?? null,
        whatsappNumber: input.whatsappNumber,
        status: "PENDING" as const,
        reviewNote: null,
        reviewedAt: null,
      };

      return await prisma.$transaction(async (tx) => {
        const profile = existing
          ? await tx.creatorProfile.update({
              where: { id: existing.id },
              data,
            })
          : await tx.creatorProfile.create({
              data: {
                userId,
                ...data,
              },
            });

        await tx.user.update({
          where: { id: userId },
          data: { role: "CREATOR" },
        });

        return profile;
      });
    } catch (error) {
      handleServiceError(error, "creatorsService.apply");
    }
  },

  /**
   * Returns the authenticated user's creator profile and application status,
   * or null if they have not applied yet.
   */
  async getMine(userId: string) {
    try {
      const profile = await prisma.creatorProfile.findUnique({
        where: { userId },
      });
      return { profile };
    } catch (error) {
      handleServiceError(error, "creatorsService.getMine");
    }
  },

  /**
   * List all the APPROVED creators
   */
  async listPublic() {
    const rows = await prisma.creatorProfile.findMany({
      where: { status: "APPROVED" },
      select: {
        id: true,
        handle: true,
        bio: true,
        followers: true,
        user: {
          select: { name: true },
        },
        _count: {
          select: {
            trips: {
              where: { status: { in: ["PUBLISHED", "SOLD_OUT"] } },
            },
          },
        },
      },
      orderBy: { followers: "desc" },
    });
  
    return {
      items: rows.map((c) => ({
        id: c.id,
        handle: c.handle,
        name: c.user?.name || c.handle,
        bio: c.bio || "Verified Romingooo expedition host.",
        followers: c.followers ?? 0,
        tripsCount: c._count.trips,
      })),
    };
  }
  
};
