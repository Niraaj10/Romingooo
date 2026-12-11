"use client";

import { useRouter } from "next/navigation";
import { AIPlannerSection } from "@/components/planner";
import { plannerApi } from "@/lib/api/planner";
import { useAuthStore } from "@/store/useAuthStore";

export default function PlannerPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  return (
    <AIPlannerSection
      onGeneratePlan={async (req, onStatusChange) => {
        if (!user) {
          router.push("/login");
          throw new Error("Please sign in to generate AI itineraries.");
        }
        return plannerApi.generateAndWait(req, onStatusChange);
      }}
      onSaveGuide={async ({ plan, dayTierMap }) => {
        if (!user) {
          router.push("/login");
          return;
        }
        await plannerApi.saveMixedItinerary({ plan, dayTierMap });
      }}
    />
  );
}
