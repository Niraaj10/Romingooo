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
  time: string;
  title: string;
  area: string;
  detail: string;
  costInr: number;
  tag: "Stay" | "Transit" | "Activity" | "Food";
};

export type TierDayVariant = {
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
  label: string;
  tagline: string;
  stayStyle: string;
  transitStyle: string;
  totalPerPersonInr: number;
  recommended?: boolean;
};

export type GeneratedTripPlan = {
  id: string;
  destination: string;
  region: string;
  daysCount: number;
  travelers: number;
  vibe: TripVibe;
  summary: string;
  tiers: Record<PlanTierKey, PlanTierSummary>;
  days: PlannerDay[];
};