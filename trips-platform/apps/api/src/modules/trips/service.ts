import { randomBytes } from "node:crypto";
import { prisma, type Prisma, type TripEventType } from "@trips/db";
import {
  buildWhatsAppLink,
  type CreateTripInput,
  type ListTripsQuery,
  type MediaRegisterInput,
  type TripItineraryInput,
  type UpdateTripInput,
} from "@trips/shared";
import { env } from "../../config/env";
import { audit } from "../../lib/audit";
import { logger } from "../../lib/logger";
import { isOwnMediaUrl } from "../../lib/storage";
import { AppError } from "../../middleware/errors";
import { estimateTotals, itineraryInclude, replaceDays } from "../itineraries/repository";
import { ownedTripInclude, PUBLIC_STATUSES, tripsRepository, type OwnedTrip } from "./repository";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const formatDates = (start: Date, end: Date): string => `${dateFmt.format(start)} to ${dateFmt.format(end)}`;

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "trip"}-${randomBytes(3).toString("hex")}`;
}

/**
 * Uniform error boundary for trip service operations:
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
      throw new AppError(404, "Requested trip record or pagination cursor was not found", "not_found");
    }
    if (code === "P2002") {
      throw new AppError(409, "A trip with this slug or unique field already exists", "conflict");
    }
  }
  logger.error({ err: error, context }, "tripsService unexpected failure");
  throw new AppError(500, "Trips service error", "internal_error");
}

async function ownedOrThrow(userId: string, tripId: string): Promise<OwnedTrip> {
  const trip = await tripsRepository.findOwned(userId, tripId);
  if (!trip) {
    throw new AppError(404, "Trip not found", "not_found");
  }
  return trip;
}

export const tripsService = {
  // ---------- Public ----------
  async listPublic(query: ListTripsQuery) {
    try {
      const where: Prisma.TripWhereInput = {
        status: { in: PUBLIC_STATUSES },
        endDate: { gte: new Date() },
        ...(query.destination
          ? { destination: { contains: query.destination, mode: "insensitive" } }
          : {}),
      };

      const rows = await prisma.trip.findMany({
        where,
        orderBy: [{ startDate: "asc" }, { id: "asc" }],
        take: query.limit + 1,
        ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
        include: {
          // media: { where: { kind: "COVER" }, take: 1 },
          media: {
            orderBy: [{ position: "asc" }],
            take: 5,
          },
          creator: { select: { handle: true } },
        },
      });

      const page = rows.slice(0, query.limit);
      console.log("listPublic media:", page.map((t) => ({ slug: t.slug, media: t.media })));
      return {
        items: page.map((t) => ({
          id: t.id,
          slug: t.slug,
          title: t.title,
          destination: t.destination,
          startDate: t.startDate,
          endDate: t.endDate,
          pricePerSlotInr: t.pricePerSlotInr,
          slotsLeft: t.slotsLeft,
          soldOut: t.status === "SOLD_OUT" || t.slotsLeft === 0,
          coverUrl: t.media.find((m) => m.kind === "COVER")?.url ?? t.media[0]?.url ?? null,
          creatorHandle: t.creator.handle,
        })),
        nextCursor: rows.length > query.limit ? (page[page.length - 1]?.id ?? null) : null,
      };
    } catch (error) {
      handleServiceError(error, "tripsService.listPublic");
    }
  },

  /** Public trip page data (FR-PAGE-1, FR-PAGE-2). Builds the prefilled WhatsApp deep link (FR-WA-1..3). */
  async getPublic(slug: string) {
    try {
      const trip = await tripsRepository.findPublicBySlug(slug);
      if (!trip) {
        throw new AppError(404, "Trip not found", "not_found");
      }

      const { whatsappNumber, ...creator } = trip.creator;
      const soldOut = trip.status === "SOLD_OUT" || trip.slotsLeft === 0;

      return {
        ...trip,
        creator,
        soldOut,
        whatsappUrl: soldOut
          ? null
          : buildWhatsAppLink({
              number: whatsappNumber,
              tripTitle: trip.title,
              dates: formatDates(trip.startDate, trip.endDate),
              tripUrl: `${env.SITE_URL}/trips/${trip.slug}`,
            }),
      };
    } catch (error) {
      handleServiceError(error, "tripsService.getPublic");
    }
  },

  async recordEvent(tripId: string, type: TripEventType): Promise<void> {
    try {
      const trip = await tripsRepository.findPublicById(tripId);
      if (!trip) {
        throw new AppError(404, "Trip not found", "not_found");
      }
      await prisma.tripEvent.create({ data: { tripId, type } });
    } catch (error) {
      handleServiceError(error, "tripsService.recordEvent");
    }
  },

  // ---------- Creator ----------
  /** Only approved creators can create trips (FR-CRE-2, FR-ADM-1). Trips start as drafts. */
  async create(userId: string, input: CreateTripInput) {
    try {
      const creator = await tripsRepository.findApprovedCreatorByUserId(userId);
      if (!creator) {
        throw new AppError(403, "Only approved creators can create trips", "not_approved");
      }

      const { costs, ...fields } = input;
      return await prisma.trip.create({
        data: {
          ...fields,
          creatorId: creator.id,
          slug: slugify(input.title),
          slotsLeft: input.totalSlots,
          status: "DRAFT",
          costs: { create: costs },
        },
        include: ownedTripInclude,
      });
    } catch (error) {
      handleServiceError(error, "tripsService.create");
    }
  },

  async getOwned(userId: string, tripId: string): Promise<OwnedTrip> {
    try {
      return await ownedOrThrow(userId, tripId);
    } catch (error) {
      handleServiceError(error, "tripsService.getOwned");
    }
  },

  async update(userId: string, tripId: string, input: UpdateTripInput): Promise<OwnedTrip> {
    try {
      const trip = await ownedOrThrow(userId, tripId);
      if (trip.status === "CLOSED") {
        throw new AppError(409, "This trip is closed", "trip_closed");
      }

      const { costs, ...fields } = input;
      const start = fields.startDate ?? trip.startDate;
      const end = fields.endDate ?? trip.endDate;
      if (end < start) {
        throw new AppError(400, "endDate must be on or after startDate", "validation_failed");
      }

      // Changing totalSlots shifts slotsLeft by the same delta, clamped to [0, totalSlots]
      let slotsLeft = trip.slotsLeft;
      if (fields.totalSlots !== undefined && fields.totalSlots !== trip.totalSlots) {
        slotsLeft = Math.min(fields.totalSlots, Math.max(0, trip.slotsLeft + (fields.totalSlots - trip.totalSlots)));
      }

      const isLive = trip.status === "PUBLISHED" || trip.status === "SOLD_OUT";
      const status = isLive ? (slotsLeft === 0 ? "SOLD_OUT" : "PUBLISHED") : trip.status;

      await prisma.$transaction(async (tx) => {
        await tx.trip.update({ where: { id: tripId }, data: { ...fields, slotsLeft, status } });
        if (costs) {
          await tx.tripCost.deleteMany({ where: { tripId } });
          await tx.tripCost.createMany({ data: costs.map((c) => ({ ...c, tripId })) });
        }
      });

      if (isLive && (fields.pricePerSlotInr !== undefined || fields.startDate || fields.endDate)) {
        await audit(userId, "trip.update_key_fields", "Trip", tripId, {
          pricePerSlotInr: fields.pricePerSlotInr ?? null,
          startDate: fields.startDate?.toISOString() ?? null,
          endDate: fields.endDate?.toISOString() ?? null,
        });
      }

      return await ownedOrThrow(userId, tripId);
    } catch (error) {
      handleServiceError(error, "tripsService.update");
    }
  },

  /** Replaces the creator's day-by-day plan for this trip (FR-TRIP-2). */
  async setItinerary(userId: string, tripId: string, input: TripItineraryInput) {
    try {
      const trip = await ownedOrThrow(userId, tripId);
      if (trip.status === "CLOSED") {
        throw new AppError(409, "This trip is closed", "trip_closed");
      }

      const totals = estimateTotals(input.days);
      const existing = trip.itineraries[0];

      await prisma.$transaction(async (tx) => {
        const data = {
          title: trip.title,
          destination: trip.destination,
          daysCount: input.days.length,
          totalCostMinInr: totals?.min ?? null,
          totalCostMaxInr: totals?.max ?? null,
        };
        const itineraryId = existing
          ? (await tx.itinerary.update({ where: { id: existing.id }, data })).id
          : (await tx.itinerary.create({ data: { ...data, tripId, source: "CREATOR" } })).id;

        await replaceDays(tx, itineraryId, input.days);
      });

      return await prisma.itinerary.findFirstOrThrow({
        where: { tripId, source: "CREATOR" },
        include: itineraryInclude,
      });
    } catch (error) {
      handleServiceError(error, "tripsService.setItinerary");
    }
  },

  /** Sends a draft to the admin queue for approval before it goes live (FR-ADM-1). */
  async submit(userId: string, tripId: string) {
    try {
      const trip = await ownedOrThrow(userId, tripId);
      if (trip.status !== "DRAFT") {
        throw new AppError(409, "Only drafts can be submitted for review", "invalid_status");
      }
      if (!trip.itineraries[0] || trip.itineraries[0].days.length === 0) {
        throw new AppError(400, "Add a day-by-day itinerary before submitting", "itinerary_required");
      }

      return await prisma.trip.update({
        where: { id: tripId },
        data: { status: "PENDING_REVIEW", reviewNote: null },
      });
    } catch (error) {
      handleServiceError(error, "tripsService.submit");
    }
  },

  /** Creators update slots left manually in Release 1 (FR-TRIP-4). Zero marks the trip sold out. */
  async updateSlots(userId: string, tripId: string, slotsLeft: number) {
    try {
      const trip = await ownedOrThrow(userId, tripId);
      if (trip.status === "CLOSED") {
        throw new AppError(409, "This trip is closed", "trip_closed");
      }
      if (slotsLeft > trip.totalSlots) {
        throw new AppError(400, "slotsLeft cannot exceed totalSlots", "invalid_slots");
      }

      const isLive = trip.status === "PUBLISHED" || trip.status === "SOLD_OUT";
      const status = isLive ? (slotsLeft === 0 ? "SOLD_OUT" : "PUBLISHED") : trip.status;

      return await prisma.trip.update({
        where: { id: tripId },
        data: { slotsLeft, status },
      });
    } catch (error) {
      handleServiceError(error, "tripsService.updateSlots");
    }
  },

  async close(userId: string, tripId: string) {
    try {
      const trip = await ownedOrThrow(userId, tripId);
      if (trip.status === "CLOSED") {
        return trip;
      }

      return await prisma.trip.update({
        where: { id: tripId },
        data: { status: "CLOSED" },
      });
    } catch (error) {
      handleServiceError(error, "tripsService.close");
    }
  },

  /** Copies a trip (details, costs, media, and itinerary) into a new draft for the next departure (FR-TRIP-7). */
  async duplicate(userId: string, tripId: string): Promise<OwnedTrip> {
    try {
      const trip = await ownedOrThrow(userId, tripId);
      const source = trip.itineraries[0];

      const newId = await prisma.$transaction(async (tx) => {
        const copy = await tx.trip.create({
          data: {
            creatorId: trip.creatorId,
            slug: slugify(trip.title),
            title: trip.title,
            destination: trip.destination,
            startDate: trip.startDate,
            endDate: trip.endDate,
            description: trip.description,
            pricePerSlotInr: trip.pricePerSlotInr,
            totalSlots: trip.totalSlots,
            slotsLeft: trip.totalSlots,
            bookingDeadline: trip.bookingDeadline,
            difficulty: trip.difficulty,
            fitnessLevel: trip.fitnessLevel,
            inclusions: trip.inclusions,
            exclusions: trip.exclusions,
            safetyNotes: trip.safetyNotes,
            termsText: trip.termsText,
            status: "DRAFT",
            costs: {
              create: trip.costs.map((c) => ({
                category: c.category,
                amountInr: c.amountInr,
                notes: c.notes,
              })),
            },
            media: {
              create: trip.media.map((m) => ({
                kind: m.kind,
                url: m.url,
                position: m.position,
              })),
            },
          },
        });

        if (source) {
          const clonedItinerary = await tx.itinerary.create({
            data: {
              tripId: copy.id,
              source: "CREATOR",
              title: source.title,
              summary: source.summary,
              destination: source.destination,
              daysCount: source.daysCount,
              totalCostMinInr: source.totalCostMinInr,
              totalCostMaxInr: source.totalCostMaxInr,
            },
          });

          await replaceDays(
            tx,
            clonedItinerary.id,
            source.days.map((d) => ({
              dayNumber: d.dayNumber,
              title: d.title,
              notes: d.notes ?? undefined,
              stops: d.stops.map((s) => ({
                name: s.name,
                lat: s.lat ?? undefined,
                lng: s.lng ?? undefined,
                startTime: s.startTime ?? undefined,
                durationMin: s.durationMin ?? undefined,
                costEstimateInr: s.costEstimateInr ?? undefined,
                notes: s.notes ?? undefined,
              })),
            })),
          );
        }

        return copy.id;
      });

      return await ownedOrThrow(userId, newId);
    } catch (error) {
      handleServiceError(error, "tripsService.duplicate");
    }
  },

  /** Lists the creator's trips with aggregated page views and WhatsApp button clicks (FR-DASH-1, FR-DASH-2). */
  async listMine(userId: string) {
    try {
      const trips = await prisma.trip.findMany({
        where: { creator: { userId } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          slug: true,
          title: true,
          destination: true,
          status: true,
          startDate: true,
          endDate: true,
          totalSlots: true,
          slotsLeft: true,
          reviewNote: true,
        },
      });

      const counts = await prisma.tripEvent.groupBy({
        by: ["tripId", "type"],
        where: { tripId: { in: trips.map((t) => t.id) } },
        _count: { _all: true },
      });

      return trips.map((t) => ({
        ...t,
        views: counts.find((c) => c.tripId === t.id && c.type === "VIEW")?._count._all ?? 0,
        clicks: counts.find((c) => c.tripId === t.id && c.type === "WHATSAPP_CLICK")?._count._all ?? 0,
      }));
    } catch (error) {
      handleServiceError(error, "tripsService.listMine");
    }
  },

  /** Daily views and WhatsApp clicks for the last N days (zero-filled). */
  async stats(userId: string, tripId: string, days: number) {
    try {
      await ownedOrThrow(userId, tripId);
      const since = new Date(Date.now() - days * 86_400_000);

      const events = await prisma.tripEvent.findMany({
        where: { tripId, createdAt: { gte: since } },
        select: { type: true, createdAt: true },
      });

      const series = new Map<string, { date: string; views: number; clicks: number }>();
      for (let i = 0; i < days; i++) {
        const d = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
        series.set(d, { date: d, views: 0, clicks: 0 });
      }

      for (const e of events) {
        const row = series.get(e.createdAt.toISOString().slice(0, 10));
        if (!row) continue;
        if (e.type === "VIEW") row.views++;
        else row.clicks++;
      }

      return {
        totalViews: events.filter((e) => e.type === "VIEW").length,
        totalClicks: events.filter((e) => e.type === "WHATSAPP_CLICK").length,
        daily: [...series.values()],
      };
    } catch (error) {
      handleServiceError(error, "tripsService.stats");
    }
  },

  // ---------- Media ----------
  async addMedia(userId: string, tripId: string, input: MediaRegisterInput) {
    try {
      await ownedOrThrow(userId, tripId);
      if (!isOwnMediaUrl(input.url)) {
        throw new AppError(400, "Upload the image through the upload endpoint first", "invalid_media_url");
      }

      return await prisma.$transaction(async (tx) => {
        if (input.kind === "COVER") {
          await tx.tripMedia.updateMany({
            where: { tripId, kind: "COVER" },
            data: { kind: "GALLERY" },
          });
        }
        return tx.tripMedia.create({
          data: { tripId, kind: input.kind, url: input.url, position: input.position },
        });
      });
    } catch (error) {
      handleServiceError(error, "tripsService.addMedia");
    }
  },

  async removeMedia(userId: string, tripId: string, mediaId: string): Promise<void> {
    try {
      await ownedOrThrow(userId, tripId);
      const { count } = await prisma.tripMedia.deleteMany({
        where: { id: mediaId, tripId },
      });
      if (count === 0) {
        throw new AppError(404, "Media not found", "not_found");
      }
    } catch (error) {
      handleServiceError(error, "tripsService.removeMedia");
    }
  },
};