import type { GeneratedTripPlan, PlanTierKey } from "../planner/types";

export type SharedGuideRecord = {
  slug: string;
  title: string;
  authorName: string;
  authorHandle?: string;
  createdAt: string;
  viewsCount: number;
  selectedTierLabel: string;
  totalPerPersonInr: number;
  dayTierMap: Record<number, PlanTierKey>;
  plan: GeneratedTripPlan;
  packingTips: string[];
};
