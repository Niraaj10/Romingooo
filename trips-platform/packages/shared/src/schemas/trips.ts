import { z } from "zod";

const CostLine = z.object({
  category: z.string().trim().min(1).max(60),
  amountInr: z.number().int().min(0).max(10_000_000),
  notes: z.string().max(200).optional(),
});
export type CostLine = z.infer<typeof CostLine>;

const TripFields = z.object({
  title: z.string().trim().min(3).max(160),
  destination: z.string().trim().min(2).max(120),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  description: z.string().trim().max(5000).default(""),
  pricePerSlotInr: z.number().int().positive().max(10_000_000),
  totalSlots: z.number().int().positive().max(500),
  bookingDeadline: z.coerce.date().optional(),
  difficulty: z.enum(["easy", "moderate", "hard", "extreme"]).optional(),
  fitnessLevel: z.string().trim().max(200).optional(),
  inclusions: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  exclusions: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  safetyNotes: z.string().trim().max(2000).optional(),
  /** The creator's own booking and cancellation terms, shown on the trip page (FR-TRIP-5). */
  termsText: z.string().trim().max(3000).optional(),
  costs: z.array(CostLine).max(30).default([]),
});

/** Creator creates a trip page (FR-TRIP-1..5). */
export const CreateTripInput = TripFields.refine((v) => v.endDate >= v.startDate, {
  message: "endDate must be on or after startDate",
  path: ["endDate"],
});
export type CreateTripInput = z.infer<typeof CreateTripInput>;

/** Creator edits a trip. Every field is optional; costs replaces the whole list when sent. */
export const UpdateTripInput = TripFields.partial().refine(
  (v) => !v.startDate || !v.endDate || v.endDate >= v.startDate,
  { message: "endDate must be on or after startDate", path: ["endDate"] },
);
export type UpdateTripInput = z.infer<typeof UpdateTripInput>;

/** Creator updates slots left by hand (FR-TRIP-4). */
export const UpdateSlotsInput = z.object({ slotsLeft: z.number().int().min(0) });
export type UpdateSlotsInput = z.infer<typeof UpdateSlotsInput>;

/** Page view or "Book my slot" click (FR-WA-7). */
export const TripEventInput = z.object({ type: z.enum(["VIEW", "WHATSAPP_CLICK"]) });
export type TripEventInput = z.infer<typeof TripEventInput>;

export const MediaRegisterInput = z.object({
  url: z.string().url().max(500),
  kind: z.enum(["COVER", "GALLERY"]).default("GALLERY"),
  position: z.number().int().min(0).max(50).default(0),
});
export type MediaRegisterInput = z.infer<typeof MediaRegisterInput>;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const PresignInput = z.object({
  contentType: z.enum(ALLOWED_IMAGE_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_BYTES),
});
export type PresignInput = z.infer<typeof PresignInput>;

export const ListTripsQuery = z.object({
  destination: z.string().trim().min(1).max(120).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  cursor: z.string().max(100).optional(),
});
export type ListTripsQuery = z.infer<typeof ListTripsQuery>;
