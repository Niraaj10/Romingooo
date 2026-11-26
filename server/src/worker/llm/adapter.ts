import type { PlannerInput } from '@trips/shared';

export interface GeneratedItinerary {
  style: 'budget' | 'balanced' | 'comfort';
  title: string;
  summary: string;
  totalCostMinInr: number;
  totalCostMaxInr: number;
  days: Array<{
    dayNumber: number;
    title: string;
    notes?: string;
    stops: Array<{
      name: string;
      startTime?: string;
      durationMin: number;
      costEstimateInr: number;
      notes?: string;
    }>;
  }>;
}

export interface LlmProvider {
  generateItinerary(input: PlannerInput, style: 'budget' | 'balanced' | 'comfort'): Promise<GeneratedItinerary>;
}
