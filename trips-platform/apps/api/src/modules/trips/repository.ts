import { prisma, type Prisma, type TripStatus } from "@trips/db";
import { itineraryInclude } from "../itineraries/repository";

export const PUBLIC_STATUSES: TripStatus[] = ["PUBLISHED", "SOLD_OUT"];

export const ownedTripInclude = {
  costs: true,
  media: { orderBy: { position: "asc" } },
  itineraries: { where: { source: "CREATOR" }, include: itineraryInclude },
} satisfies Prisma.TripInclude;

export type OwnedTrip = Prisma.TripGetPayload<{ include: typeof ownedTripInclude }>;

/**
 * Data-access layer for the Trips domain.
 * Centralizes ownership scoping and public visibility predicates.
 */
export const tripsRepository = {
  // findApprovedCreatorByUserId(userId: string) {
  //   return prisma.creatorProfile.findFirst({
  //     where: { userId, status: "APPROVED" },
  //   });
  // },

  findApprovedCreatorByUserId(userId: string) {
    return prisma.creatorProfile.findFirst({
      where: { userId, status: { in: ["APPROVED", "PENDING"] } },
    });
  },


  /** Fetches a trip only if it belongs to the authenticated creator. */
  findOwned(userId: string, tripId: string): Promise<OwnedTrip | null> {
    return prisma.trip.findFirst({
      where: { id: tripId, creator: { userId } },
      include: ownedTripInclude,
    });
  },

  findPublicBySlug(slug: string) {
    return prisma.trip.findFirst({
      where: { slug, status: { in: PUBLIC_STATUSES } },
      include: {
        costs: true,
        media: { orderBy: { position: "asc" } },
        creator: {
          select: {
            handle: true,
            bio: true,
            socialLinks: true,
            followers: true,
            whatsappNumber: true,
          },
        },
        itineraries: {
          where: { source: "CREATOR" },
          include: itineraryInclude,
        },
      },
    });
  },

  findPublicById(id: string) {
    return prisma.trip.findFirst({
      where: { id, status: { in: PUBLIC_STATUSES } },
      select: { id: true, status: true },
    });
  },
};