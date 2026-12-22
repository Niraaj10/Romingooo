import { apiRequest } from "@/lib/api/client";
import type { HostedBatch, NewExpeditionPayload } from "@/components/creator/types";

export interface CreatorProfileRecord {
  id: string;
  userId: string;
  handle: string;
  bio: string | null;
  whatsappNumber: string | null;
  followers: number | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote?: string | null;
  createdAt: string;
}

export interface PublicCreator {
  id: string;
  handle: string;
  name: string;
  bio: string;
  followers: number;
  tripsCount: number;
}

interface RawTrip {
  id: string;
  slug: string;
  title: string;
  destination: string;
  category?: string;
  startDate: string;
  endDate: string;
  pricePerSlotInr: number;
  totalSlots: number;
  slotsLeft: number;
  status: HostedBatch["tripStatus"];
  days?: number;
}

function mapTripToBatch(raw: RawTrip): HostedBatch {
  const totalSeats = Number(raw.totalSlots ?? 12);
  const slotsLeft = Number(raw.slotsLeft ?? totalSeats);
  const bookedSeats = Math.max(0, totalSeats - slotsLeft);

  const start = raw.startDate ? new Date(raw.startDate) : null;
  const end = raw.endDate ? new Date(raw.endDate) : null;
  const days =
    start && end
      ? Math.max(
        1,
        Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
      )
      : Number(raw.days ?? 5);

  const tripStatus = String(
    raw.status ?? "DRAFT"
  ).toUpperCase() as HostedBatch["tripStatus"];

  const status: HostedBatch["status"] =
    tripStatus === "DRAFT"
      ? "Draft"
      : tripStatus === "PENDING_REVIEW"
        ? "Under Review"
        : tripStatus === "CLOSED"
          ? "Closed"
          : tripStatus === "SOLD_OUT" || slotsLeft === 0
            ? "Sold Out"
            : slotsLeft <= 3
              ? "Filling Fast"
              : "Live";

  return {
    id: String(raw.id),
    slug: String(raw.slug ?? raw.id),
    title: String(raw.title ?? "Untitled Expedition"),
    region: String(raw.destination ?? "India"),
    category: (raw.category ?? "Himalayas") as HostedBatch["category"],
    departureDate: start
      ? start.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      : "Upcoming",
    days,
    priceInr: Number(raw.pricePerSlotInr ?? 0),
    bookedSeats,
    totalSeats,
    tripStatus,
    status,
  };
}

export const creatorsApi = {
  async getMyProfile(): Promise<CreatorProfileRecord | null> {
    try {
      return await apiRequest<CreatorProfileRecord>("/creators/me", {
        method: "GET",
      });
    } catch {
      return null;
    }
  },

  async apply(payload: {
    handle: string;
    whatsappNumber: string;
    bio?: string;
  }): Promise<CreatorProfileRecord> {
    const cleanHandle = payload.handle.replace(/^@+/, "").trim();
    const cleanWhatsapp = payload.whatsappNumber.replace(/\D/g, "");

    return apiRequest<CreatorProfileRecord>("/creators/apply", {
      method: "POST",
      body: {
        handle: cleanHandle,
        whatsappNumber: cleanWhatsapp,
        bio: payload.bio,
      },
    });
  },

  async listMyTrips(): Promise<HostedBatch[]> {
    const data = await apiRequest<RawTrip[]>("/creator/trips", {
      method: "GET",
    });
    return Array.isArray(data) ? data.map(mapTripToBatch) : [];
  },

  async updateSlots(tripId: string, slotsLeft: number): Promise<HostedBatch> {
    const updated = await apiRequest<RawTrip>(
      `/trips/${encodeURIComponent(tripId)}/slots`,
      {
        method: "PATCH",
        body: { slotsLeft },
      }
    );
    return mapTripToBatch(updated);
  },

  async createTrip(payload: NewExpeditionPayload): Promise<HostedBatch> {
    const start = new Date(`${payload.departureDate}T00:00:00.000Z`);
    const end = payload.endDate
      ? new Date(`${payload.endDate}T00:00:00.000Z`)
      : new Date(start.getTime() + Math.max(0, payload.days - 1) * 86_400_000);

    // 1. Create the main `Trip` + `TripCost` rows
    const created = await apiRequest<RawTrip>("/trips", {
      method: "POST",
      body: {
        title: payload.title,
        destination: payload.region,
        description: payload.description ?? payload.summary,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        pricePerSlotInr: payload.priceInr,
        totalSlots: payload.totalSeats,

        difficulty: payload.difficulty,
        fitnessLevel: payload.fitnessLevel,
        bookingDeadline: payload.bookingDeadline
          ? new Date(`${payload.bookingDeadline}T23:59:59.000Z`).toISOString()
          : undefined,
        inclusions: payload.inclusions ?? [],
        exclusions: payload.exclusions ?? [],
        safetyNotes: payload.safetyNotes,
        termsText: payload.termsText,

        costs: (payload.costs ?? []).map((c) => ({
          category:
            c.category?.trim() || (c.included ? "INCLUSION" : "EXCLUSION"),
          label: c.label.trim(),
          amountInr: Number(c.amountInr) || 0,
          included: Boolean(c.included),
        })),
      },
    });

    // 2. Attach `TripMedia` rows (uploaded Cloudinary URLs or pasted links)
    const mediaUrls = (payload.mediaUrls ?? [])
      .map((u) => u.trim())
      .filter(Boolean);

    if (mediaUrls.length > 0) {
      await Promise.all(
        mediaUrls.map(async (url, position) => {
          try {
            await apiRequest(`/trips/${encodeURIComponent(created.id)}/media`, {
              method: "POST",
              body: {
                url,
                kind: position === 0 ? "COVER" : "GALLERY",
                position,
              },
            });
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            throw new Error(
              `Trip created, but failed to save media #${position + 1} (${url}): ${message}`
            );
          }
        })
      );
    }


    // 3. Persist `CREATOR` Itinerary -> ItineraryDay -> Stop
    if (payload.itinerary && payload.itinerary.length > 0) {
      await apiRequest(`/trips/${encodeURIComponent(created.id)}/itinerary`, {
        method: "PUT",
        body: {
          days: payload.itinerary.map((d, idx) => ({
            dayNumber: idx + 1,
            title: d.title.trim() || `Day ${idx + 1}`,
            notes: d.notes?.trim() || undefined,
            stops: (d.stops ?? [])
              .filter((s) => s.name.trim().length > 0)
              .map((s, sIdx) => ({
                name: s.name.trim(),
                startTime: s.startTime?.trim() || undefined,
                durationMin: s.durationMin,
                notes: s.notes?.trim() || undefined,
                position: sIdx,
              })),
          })),
        },
      }).catch(() => { });
    }

    return mapTripToBatch(created);
  },

  async deleteMedia(tripId: string, mediaId: string): Promise<void> {
    await apiRequest(
      `/trips/${encodeURIComponent(tripId)}/media/${encodeURIComponent(mediaId)}`,
      { method: "DELETE" }
    );
  },

  
  async listPublic(): Promise<PublicCreator[]> {
    const res = await apiRequest<{ items?: PublicCreator[] } | PublicCreator[]>(
      "/creators",
      { method: "GET" }
    );
    return Array.isArray(res) ? res : res?.items ?? [];
  },
  
};
