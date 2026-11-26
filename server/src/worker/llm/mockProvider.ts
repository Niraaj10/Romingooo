import type { PlannerInput } from '@trips/shared';
import type { LlmProvider, GeneratedItinerary } from './adapter.js';

export class MockLlmProvider implements LlmProvider {
  async generateItinerary(
    input: PlannerInput,
    style: 'budget' | 'balanced' | 'comfort'
  ): Promise<GeneratedItinerary> {
    const multiplier = style === 'budget' ? 0.7 : style === 'balanced' ? 1 : 1.35;
    const baseCost = Math.round(input.budgetInr * multiplier);

    return {
      style,
      title: `${style.charAt(0).toUpperCase() + style.slice(1)} ${input.destination} Escape`,
      summary: `A ${input.days}-day ${style} itinerary tailored for ${input.groupType} travellers.`,
      totalCostMinInr: Math.round(baseCost * 0.9),
      totalCostMaxInr: Math.round(baseCost * 1.1),
      days: Array.from({ length: input.days }, (_, idx) => ({
        dayNumber: idx + 1,
        title: `Day ${idx + 1} in ${input.destination}`,
        stops: [
          {
            name: `${input.destination} Central Viewpoint`,
            startTime: '09:00',
            durationMin: 120,
            costEstimateInr: 200,
            notes: 'Morning exploration',
          },
        ],
      })),
    };
  }
}
