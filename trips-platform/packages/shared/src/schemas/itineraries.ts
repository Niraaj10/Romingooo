import { z } from "zod";

/** A stop as submitted by a creator or traveller (duration and cost are optional). */
export const StopInput = z.object({
  name: z.string().trim().min(1).max(160),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  startTime: z.string().max(20).optional(),
  durationMin: z.number().int().min(5).max(1440).optional(),
  costEstimateInr: z.number().int().min(0).max(10_000_000).optional(),
  notes: z.string().max(500).optional(),
});
export type StopInput = z.infer<typeof StopInput>;

export const DayInput = z.object({
  dayNumber: z.number().int().min(1).max(60),
  title: z.string().trim().min(1).max(160),
  notes: z.string().max(1000).optional(),
  stops: z.array(StopInput).min(1).max(15),
});
export type DayInput = z.infer<typeof DayInput>;

export const DaysInput = z
  .array(DayInput)
  .min(1)
  .max(60)
  .refine((days) => new Set(days.map((d) => d.dayNumber)).size === days.length, "Day numbers must be unique");

/** Creator replaces a trip's itinerary. */
export const TripItineraryInput = z.object({ days: DaysInput });
export type TripItineraryInput = z.infer<typeof TripItineraryInput>;

/** Traveller edits their own itinerary: add, remove, reorder or replace stops (FR-AI-6). */
export const ItineraryEditInput = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  summary: z.string().max(600).optional(),
  days: DaysInput,
});
export type ItineraryEditInput = z.infer<typeof ItineraryEditInput>;

/** Build a custom itinerary by taking days from the three AI plans (FR-AI-5). */
export const MixInput = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  days: z
    .array(z.object({ itineraryId: z.string().min(1), dayNumber: z.number().int().min(1) }))
    .min(1)
    .max(21),
});
export type MixInput = z.infer<typeof MixInput>;

export const GuideCreateInput = z.object({
  itineraryId: z.string().min(1),
  title: z.string().trim().min(1).max(160).optional(),
});
export type GuideCreateInput = z.infer<typeof GuideCreateInput>;

export const GuideUpdateInput = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    visibility: z.enum(["PRIVATE", "LINK"]).optional(),
  })
  .refine((v) => v.title !== undefined || v.visibility !== undefined, "Nothing to update");
export type GuideUpdateInput = z.infer<typeof GuideUpdateInput>;
