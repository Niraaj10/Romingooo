"use client";

import {
  AIPlannerSection,
  type GeneratedTripPlan,
  type PlannerRequest,
  type PlanTierKey,
} from "@/components/planner";

export default function PlannerPage() {
  // Optional: wire to your backend planner API (e.g., POST /api/planner/generate)
  const handleGeneratePlan = async (
    req: PlannerRequest
  ): Promise<GeneratedTripPlan> => {
    const res = await fetch("/api/planner/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error("Failed to generate AI plan");
    return res.json();
  };

  const handleSaveGuide = async (payload: {
    plan: GeneratedTripPlan;
    dayTierMap: Record<number, PlanTierKey>;
    totalPerPersonInr: number;
  }) => {
    console.log("Saving customized guide to user profile:", payload);
  };

  return (
    <AIPlannerSection
      // Omit onGeneratePlan until your backend endpoint is live to use the instant local preview generator
      onSaveGuide={handleSaveGuide}
    />
  );
}