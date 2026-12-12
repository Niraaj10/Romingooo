export type PlanTierKey = "budget" | "balanced" | "comfort";

export type TripVibe =
  | "Mountains & Treks"
  | "Culture & Heritage"
  | "Beaches & Slow"
  | "Food & Cafes"
  | "Adventure & Roadtrip";

export type PlannerRequest = {
  destination: string;
  days: number;
  travelers: number;
  vibe: TripVibe;
  preferredTier: PlanTierKey;
  notes?: string;
};

export type DayStop = {
  id?: string;
  time: string;
  title: string;
  area: string;
  detail: string;
  costInr: number;
  tag: "Stay" | "Transit" | "Activity" | "Food";
  verified?: boolean;
  durationMin?: number | null;
};

export type TierDayVariant = {
  itineraryId?: string;
  stayName: string;
  transitNote: string;
  dayCostInr: number;
  stops: DayStop[];
};

export type PlannerDay = {
  day: number;
  headline: string;
  variants: Record<PlanTierKey, TierDayVariant>;
};

export type PlanTierSummary = {
  key: PlanTierKey;
  itineraryId?: string;
  label: string;
  tagline: string;
  stayStyle: string;
  transitStyle: string;
  totalPerPersonInr: number;
  recommended?: boolean;
};

export type MatchingCreatorTrip = {
  id: string;
  slug: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  pricePerSlotInr: number;
  slotsLeft: number;
};

export type GeneratedTripPlan = {
  id: string;
  requestId?: string;
  destination: string;
  region: string;
  daysCount: number;
  travelers: number;
  vibe: TripVibe;
  summary: string;
  tiers: Record<PlanTierKey, PlanTierSummary>;
  days: PlannerDay[];
  matchingTrips?: MatchingCreatorTrip[];
};

export interface SavedItineraryDetail {
  id: string;
  title: string;
  summary: string | null;
  destination: string;
  source: string;
  style: string | null;
  daysCount: number;
  totalCostMinInr: number | null;
  totalCostMaxInr: number | null;
  createdAt: string;
  days: Array<{
    id: string;
    dayNumber: number;
    title: string;
    notes: string | null;
    stops: Array<{
      id: string;
      name: string;
      startTime: string | null;
      durationMin: number | null;
      costEstimateInr: number | null;
      notes: string | null;
      verified: boolean;
      lat: number | null;
      lng: number | null;
    }>;
  }>;
}
