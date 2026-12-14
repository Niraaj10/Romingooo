import type { ItineraryStyle, PlannerInput } from "@trips/shared";
import type { LlmProvider } from "./adapter";

const MULTIPLIER: Record<ItineraryStyle, number> = { budget: 0.6, balanced: 0.85, comfort: 1.15 };

/** Returns predictable placeholder data so the whole pipeline runs without an API key. */
export class MockLlmProvider implements LlmProvider {
  async generateItinerary(input: PlannerInput, style: ItineraryStyle): Promise<unknown> {
    const total = Math.round(input.budgetInr * MULTIPLIER[style]);
    return {
      style,
      title: `${input.days} days in ${input.destination} (${style})`,
      summary: `Placeholder ${style} plan for ${input.groupType} travellers at a ${input.pace} pace.`,
      days: Array.from({ length: input.days }, (_, i) => ({
        dayNumber: i + 1,
        title: `Day ${i + 1}`,
        stops: [
          { name: `Morning stop ${i + 1}`, durationMin: 120, costEstimateInr: Math.round(total / input.days / 3) },
          { name: `Afternoon stop ${i + 1}`, durationMin: 180, costEstimateInr: Math.round(total / input.days / 3) },
        ],
      })),
      totalCostMinInr: Math.round(total * 0.9),
      totalCostMaxInr: Math.round(total * 1.1),
    };
  }
}
