import { z } from 'zod';

export const PLANNER_QUEUE_NAME = 'ai-planner-jobs';

export const PlannerInputSchema = z.object({
  destination: z.string().min(2).max(120),
  days: z.number().int().min(1).max(21),
  budgetInr: z.number().int().positive().max(5000000),
  groupType: z.enum(['solo', 'friends', 'family']),
  pace: z.enum(['relaxed', 'balanced', 'packed']),
  interests: z.array(z.string().max(40)).max(8).default([]),
});

export type PlannerInput = z.infer<typeof PlannerInputSchema>;

export const TripCreateSchema = z.object({
  title: z.string().min(3).max(140),
  destination: z.string().min(2).max(120),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  description: z.string().min(10),
  pricePerSlotInr: z.number().int().positive(),
  totalSlots: z.number().int().min(1).max(500),
});

export type TripCreateInput = z.infer<typeof TripCreateSchema>;

export function buildWhatsAppBookingUrl(params: {
  whatsappNumber: string;
  tripTitle: string;
  dates: string;
  tripUrl: string;
  slots?: number;
}): string {
  const digits = params.whatsappNumber.replace(/\D/g, '');
  const slots = params.slots ?? 1;
  const text = `Hi, I'd like to confirm my booking slot for ${params.tripTitle}, ${params.dates}. Slots needed: ${slots}. ${params.tripUrl}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
