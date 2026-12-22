import { z } from "zod";

export const ITINERARY_STYLES = ["budget", "balanced", "comfort"] as const;
export const ItineraryStyle = z.enum(ITINERARY_STYLES);
export type ItineraryStyle = z.infer<typeof ItineraryStyle>;

/** What the traveller submits to the planner (FR-AI-1). */
export const PlannerInput = z.object({
  destination: z.string().trim().min(2).max(120),
  days: z.number().int().min(1).max(21),
  budgetInr: z.number().int().positive().max(5_000_000),
  groupType: z.enum(["solo", "friends", "family"]),
  pace: z.enum(["relaxed", "balanced", "packed"]),
  interests: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
});
export type PlannerInput = z.infer<typeof PlannerInput>;

export const GeneratedStop = z.object({
  name: z.string().min(1).max(160),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  startTime: z.string().max(20).optional(),
  durationMin: z.number().int().min(5).max(1440),
  costEstimateInr: z.number().int().min(0),
  notes: z.string().max(500).optional(),
});
export type GeneratedStop = z.infer<typeof GeneratedStop>;

export const GeneratedDay = z.object({
  dayNumber: z.number().int().min(1),
  title: z.string().min(1).max(160),
  stops: z.array(GeneratedStop).min(1).max(12),
});
export type GeneratedDay = z.infer<typeof GeneratedDay>;

/**
 * LLM output is untrusted. Everything the model returns must pass this schema
 * before it is saved or shown (FR-AI-2, FR-AI-9).
 */
export const GeneratedItinerary = z
  .object({
    style: ItineraryStyle,
    title: z.string().min(1).max(160),
    summary: z.string().max(600),
    days: z.array(GeneratedDay).min(1).max(21),
    totalCostMinInr: z.number().int().min(0),
    totalCostMaxInr: z.number().int().min(0),
  })
  .refine((v) => v.totalCostMinInr <= v.totalCostMaxInr, {
    message: "totalCostMinInr must be <= totalCostMaxInr",
  });
export type GeneratedItinerary = z.infer<typeof GeneratedItinerary>;

/**
 * Key for reusing an earlier result. Similar requests share a key: the destination is
 * lower-cased, the budget is rounded to the nearest 5,000 rupees and interests are
 * sorted. Different travellers can therefore reuse each other's plans (FR-AI-11).
 */
export function plannerCacheKey(input: PlannerInput): string {
  const budgetBand = Math.round(input.budgetInr / 5000) * 5000;
  const interests = [...input.interests].map((i) => i.toLowerCase()).sort();
  return [
    input.destination.trim().toLowerCase(),
    input.days,
    budgetBand,
    input.groupType,
    input.pace,
    interests.join(","),
  ].join("|");
}
