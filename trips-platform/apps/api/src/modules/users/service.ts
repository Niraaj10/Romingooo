import { prisma } from "@trips/db";
import { audit } from "../../lib/audit";
import { logger } from "../../lib/logger";
import { verifyPassword } from "../../lib/password";
import { AppError } from "../../middleware/errors";
import { toPublicUser } from "../auth/service";

/**
 * Uniform error boundary for user profile service operations:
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
      throw new AppError(404, "User account was not found", "not_found");
    }
    if (code === "P2002") {
      throw new AppError(409, "A user record conflict occurred", "conflict");
    }
  }
  logger.error({ err: error, context }, "usersService unexpected failure");
  throw new AppError(500, "User service error", "internal_error");
}

export const usersService = {
  /**
   * Retrieves the authenticated user's public profile along with their
   * creator application status (if they have applied).
   */
  async getMe(userId: string) {
    try {
      const user = await prisma.user.findUniqueOrThrow({
        where: { id: userId },
        include: {
          creatorProfile: {
            select: { id: true, handle: true, status: true, reviewNote: true },
          },
        },
      });

      return {
        ...toPublicUser(user),
        creatorProfile: user.creatorProfile,
      };
    } catch (error) {
      handleServiceError(error, "usersService.getMe");
    }
  },

  /**
   * Updates the authenticated user's display name and returns the sanitized
   * public user object.
   */
  async updateMe(userId: string, name: string) {
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { name },
      });

      return toPublicUser(updated);
    } catch (error) {
      handleServiceError(error, "usersService.updateMe");
    }
  },

  /**
   * Permanently deletes the user's account and all owned guides and itineraries
   * inside an atomic transaction (FR-AUTH-6).
   * - Requires password confirmation.
   * - Blocks deletion if the user is a creator with existing trips.
   */
  async deleteMe(userId: string, password: string): Promise<void> {
    try {
      const user = await prisma.user.findUniqueOrThrow({
        where: { id: userId },
        include: {
          creatorProfile: {
            include: { _count: { select: { trips: true } } },
          },
        },
      });

      if (!user.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
        throw new AppError(401, "Password is incorrect", "invalid_credentials");
      }

      if (user.creatorProfile && user.creatorProfile._count.trips > 0) {
        throw new AppError(
          409,
          "Close your trips and contact support before deleting a creator account",
          "has_trips",
        );
      }

      await prisma.$transaction([
        prisma.guide.deleteMany({ where: { userId } }),
        prisma.itinerary.deleteMany({ where: { ownerUserId: userId } }),
        prisma.user.delete({ where: { id: userId } }),
      ]);

      await audit(null, "user.delete", "User", userId);
    } catch (error) {
      handleServiceError(error, "usersService.deleteMe");
    }
  },
};