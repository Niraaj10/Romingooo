import { prisma, type CreatorStatus, type TripStatus } from "@trips/db";
import { env } from "../../config/env";
import { audit } from "../../lib/audit";
import { logger } from "../../lib/logger";
import { sendEmail } from "../../lib/queue";
import { AppError } from "../../middleware/errors";

export interface Page {
  limit: number;
  cursor?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
}

/**
 * Uniform error boundary for admin service operations:
 * - Re-throws domain AppErrors untouched.
 * - Maps Prisma not-found / invalid-cursor (P2025) and unique conflicts (P2002) cleanly.
 * - Logs unexpected infrastructure errors without leaking internals.
 */
function handleServiceError(error: unknown, context: string): never {
  if (error instanceof AppError) {
    throw error;
  }
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: string }).code;
    if (code === "P2025") {
      throw new AppError(404, "Requested record or pagination cursor was not found", "not_found");
    }
    if (code === "P2002") {
      throw new AppError(409, "A record with this value already exists", "conflict");
    }
  }
  logger.error({ err: error, context }, "adminService unexpected failure");
  throw new AppError(500, "Admin service error", "internal_error");
}

function paginate<T extends { id: string }>(rows: T[], limit: number): PaginatedResult<T> {
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);
  const nextCursor = hasMore ? (items[items.length - 1]?.id ?? null) : null;
  return { items, nextCursor };
}

/**
 * Dispatches transactional notification emails safely after DB commit
 * so transient queue hiccups do not fail the admin's action.
 */
async function dispatchNotificationSafe(payload: Parameters<typeof sendEmail>[0], context: string): Promise<void> {
  try {
    await sendEmail(payload);
  } catch (err) {
    logger.warn({ err, context, to: payload.to, template: payload.template }, "Failed to enqueue admin notification email");
  }
}

export const adminService = {
  // ---------- creators ----------
  async listCreators(status: CreatorStatus, { limit, cursor }: Page) {
    try {
      const rows = await prisma.creatorProfile.findMany({
        where: { status },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        include: {
          user: { select: { id: true, email: true, name: true } },
        },
      });
      return paginate(rows, limit);
    } catch (error) {
      handleServiceError(error, "adminService.listCreators");
    }
  },

  /** Approving promotes the user to CREATOR and notifies them via email (FR-CRE-2, FR-NOT-1). */
  async reviewCreator(adminId: string, profileId: string, decision: "approve" | "reject", note?: string) {
    try {
      const profile = await prisma.creatorProfile.findUnique({
        where: { id: profileId },
        include: { user: true },
      });

      if (!profile) {
        throw new AppError(404, "Application not found", "not_found");
      }
      if (profile.status !== "PENDING") {
        throw new AppError(409, "This application was already reviewed", "invalid_status");
      }

      const approved = decision === "approve";
      const [updatedProfile] = await prisma.$transaction([
        prisma.creatorProfile.update({
          where: { id: profileId },
          data: {
            status: approved ? "APPROVED" : "REJECTED",
            reviewNote: note ?? null,
            reviewedAt: new Date(),
          },
        }),
        ...(approved && profile.user.role === "TRAVELLER"
          ? [prisma.user.update({ where: { id: profile.userId }, data: { role: "CREATOR" } })]
          : []),
      ]);

      await audit(adminId, `creator.${decision}`, "CreatorProfile", profileId, { note: note ?? null });

      await dispatchNotificationSafe(
        {
          to: profile.user.email,
          template: approved ? "creator-approved" : "creator-rejected",
          data: { name: profile.user.name ?? profile.handle, note: note ?? "" },
        },
        "adminService.reviewCreator",
      );

      return updatedProfile;
    } catch (error) {
      handleServiceError(error, "adminService.reviewCreator");
    }
  },

  // ---------- trips ----------
  async listTrips(status: TripStatus, { limit, cursor }: Page) {
    try {
      const rows = await prisma.trip.findMany({
        where: { status },
        orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        include: {
          creator: { select: { handle: true, user: { select: { email: true } } } },
          _count: { select: { media: true } },
        },
      });
      return paginate(rows, limit);
    } catch (error) {
      handleServiceError(error, "adminService.listTrips");
    }
  },

  /** Approve makes the trip live. Reject returns it to draft with a note for the creator (FR-ADM-1). */
  async reviewTrip(adminId: string, tripId: string, decision: "approve" | "reject", note?: string) {
    try {
      const trip = await prisma.trip.findUnique({
        where: { id: tripId },
        include: { creator: { include: { user: true } } },
      });

      if (!trip) {
        throw new AppError(404, "Trip not found", "not_found");
      }
      if (trip.status !== "PENDING_REVIEW") {
        throw new AppError(409, "This trip is not waiting for review", "invalid_status");
      }

      const approved = decision === "approve";
      const updated = await prisma.trip.update({
        where: { id: tripId },
        data: approved
          ? { status: trip.slotsLeft === 0 ? "SOLD_OUT" : "PUBLISHED", publishedAt: new Date(), reviewNote: null }
          : { status: "DRAFT", reviewNote: note ?? "Changes requested" },
      });

      await audit(adminId, `trip.${decision}`, "Trip", tripId, { note: note ?? null });

      await dispatchNotificationSafe(
        {
          to: trip.creator.user.email,
          template: approved ? "trip-approved" : "trip-rejected",
          data: {
            name: trip.creator.user.name ?? trip.creator.handle,
            title: trip.title,
            link: `${env.SITE_URL}/trips/${trip.slug}`,
            note: note ?? "",
          },
        },
        "adminService.reviewTrip",
      );

      return updated;
    } catch (error) {
      handleServiceError(error, "adminService.reviewTrip");
    }
  },

  async suspendTrip(adminId: string, tripId: string, note?: string) {
    try {
      const trip = await prisma.trip.findUnique({ where: { id: tripId } });
      if (!trip) {
        throw new AppError(404, "Trip not found", "not_found");
      }
      if (trip.status === "CLOSED") {
        throw new AppError(409, "This trip is already closed", "invalid_status");
      }

      const updated = await prisma.trip.update({
        where: { id: tripId },
        data: { status: "CLOSED", reviewNote: note ?? "Closed by an administrator" },
      });

      await audit(adminId, "trip.suspend", "Trip", tripId, { note: note ?? null });
      return updated;
    } catch (error) {
      handleServiceError(error, "adminService.suspendTrip");
    }
  },

  // ---------- users ----------
  async setUserStatus(adminId: string, userId: string, status: "ACTIVE" | "SUSPENDED") {
    try {
      if (userId === adminId) {
        throw new AppError(400, "You cannot change your own status", "invalid_target");
      }

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        throw new AppError(404, "User not found", "not_found");
      }
      if (user.role === "ADMIN") {
        throw new AppError(403, "Administrators cannot be suspended here", "forbidden");
      }

      await prisma.$transaction([
        prisma.user.update({ where: { id: userId }, data: { status } }),
        ...(status === "SUSPENDED"
          ? [prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } })]
          : []),
      ]);

      await audit(adminId, status === "SUSPENDED" ? "user.suspend" : "user.restore", "User", userId);
    } catch (error) {
      handleServiceError(error, "adminService.setUserStatus");
    }
  },

  // ---------- audit ----------
  async auditLog({ limit, cursor }: Page) {
    try {
      const rows = await prisma.auditLog.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      });
      return paginate(rows, limit);
    } catch (error) {
      handleServiceError(error, "adminService.auditLog");
    }
  },
};