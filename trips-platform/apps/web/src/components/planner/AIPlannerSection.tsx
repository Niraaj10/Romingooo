"use client";

import { useMemo, useState } from "react";
import { buildInstantPreviewPlan, SAMPLE_GENERATED_PLAN } from "./data";
import { DayItineraryTimeline } from "./DayItineraryTimeline";
import { PlannerInputPanel } from "./PlannerInputPanel";
import { TierComparisonStrip } from "./TierComparisonStrip";
import type {
  GeneratedTripPlan,
  PlannerRequest,
  PlanTierKey,
} from "./types";

function buildUniformDayMap(
  plan: GeneratedTripPlan,
  tier: PlanTierKey
): Record<number, PlanTierKey> {
  const map: Record<number, PlanTierKey> = {};
  for (const d of plan.days) {
    map[d.day] = tier;
  }
  return map;
}

export default function AIPlannerSection({
  homeHref = "/",
  profileHref = "/profile",
  tripsHref = "/trips",
  onGeneratePlan,
  onSaveGuide,
}: {
  homeHref?: string;
  profileHref?: string;
  tripsHref?: string;
  /** Optional async API hook (e.g., POST /planner/generate) */
  onGeneratePlan?: (req: PlannerRequest) => Promise<GeneratedTripPlan>;
  /** Optional save guide callback (e.g., POST /guides) */
  onSaveGuide?: (payload: {
    plan: GeneratedTripPlan;
    dayTierMap: Record<number, PlanTierKey>;
    totalPerPersonInr: number;
  }) => Promise<void> | void;
}) {
  const [plan, setPlan] = useState<GeneratedTripPlan>(SAMPLE_GENERATED_PLAN);
  const [activeTier, setActiveTier] = useState<PlanTierKey>("balanced");
  const [dayTierMap, setDayTierMap] = useState<Record<number, PlanTierKey>>(() =>
    buildUniformDayMap(SAMPLE_GENERATED_PLAN, "balanced")
  );
  const [loading, setLoading] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const isMixed = useMemo(() => {
    const values = Object.values(dayTierMap);
    if (values.length === 0) return false;
    return !values.every((v) => v === values[0]);
  }, [dayTierMap]);

  const mixedTotalPerPersonInr = useMemo(() => {
    return plan.days.reduce((sum, day) => {
      const t = dayTierMap[day.day] || activeTier;
      return sum + day.variants[t].dayCostInr;
    }, 0);
  }, [plan, dayTierMap, activeTier]);

  const handleGenerate = async (req: PlannerRequest) => {
    setLoading(true);
    setSavedNotice(false);
    try {
      const nextPlan = onGeneratePlan
        ? await onGeneratePlan(req)
        : buildInstantPreviewPlan(req);
      setPlan(nextPlan);
      setActiveTier(req.preferredTier);
      setDayTierMap(buildUniformDayMap(nextPlan, req.preferredTier));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectWholeTier = (tier: PlanTierKey) => {
    setActiveTier(tier);
    setDayTierMap(buildUniformDayMap(plan, tier));
  };

  const handleChangeDayTier = (dayNumber: number, tier: PlanTierKey) => {
    setDayTierMap((prev) => ({
      ...prev,
      [dayNumber]: tier,
    }));
  };

  const handleSave = async () => {
    await onSaveGuide?.({
      plan,
      dayTierMap,
      totalPerPersonInr: mixedTotalPerPersonInr,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    }
  };

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-[1380px] items-center justify-between px-4 py-6 sm:px-8">
        <a
          href={homeHref}
          className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
          >
            <path d="M2 20 9.5 7l3.6 6.2L15.5 9 22 20H2Z" />
          </svg>
          Romingooo
        </a>

        <div className="flex items-center gap-2.5">
          <a
            href={tripsHref}
            className="hidden sm:inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#e7e8eb]"
          >
            Creator Trips
          </a>
          <a
            href={profileHref}
            className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#e7e8eb]"
          >
            My Profile
          </a>
          <a
            href={homeHref}
            className="inline-flex h-[40px] items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-4 text-[12.5px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
          >
            Home
          </a>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-7 px-4 pb-24 sm:px-8 lg:grid-cols-12">
        {/* Left Sticky Input Studio */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-6">
            <PlannerInputPanel
              initialRequest={{
                destination: "Spiti Valley, HP",
                days: 5,
                travelers: 2,
                vibe: "Mountains & Treks",
                preferredTier: "balanced",
              }}
              loading={loading}
              onGenerate={handleGenerate}
            />
          </div>
        </div>

        {/* Right Live Itinerary Output */}
        <div className="space-y-6 lg:col-span-8">
          {/* Dark Navy Result Banner */}
          <section className="relative overflow-hidden rounded-[30px] bg-[#0e1422] p-7 sm:p-9 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#2f6bff]/25 blur-3xl"
            />

            <div className="relative z-10 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/12 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white ring-1 ring-white/20">
                    {plan.region}
                  </span>
                  <span className="rounded-full bg-[#2f6bff] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                    {plan.daysCount} Days · {plan.travelers}{" "}
                    {plan.travelers === 1 ? "Traveler" : "Travelers"}
                  </span>
                  <span className="text-[12px] text-white/60">{plan.vibe}</span>
                </div>

                <h2 className="mt-3 text-[32px] sm:text-[42px] font-medium leading-[1.06] tracking-[-0.04em] text-white">
                  {plan.destination}{" "}
                  <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#b9c8ff]">
                    blueprint.
                  </span>
                </h2>

                <p className="mt-2.5 max-w-2xl text-[14px] leading-[1.5] text-white/75">
                  {plan.summary}
                </p>
              </div>

              {/* Save & Share Actions */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex h-[46px] items-center justify-center rounded-full bg-[#272e3b] px-5 text-[13px] font-medium text-white transition-colors hover:bg-white/20"
                >
                  {copiedNotice ? "Link copied!" : "Share guide"}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex h-[46px] items-center justify-center rounded-full bg-white px-6 text-[13.5px] font-medium text-[#0f141c] transition-transform duration-300 hover:-translate-y-0.5"
                >
                  {savedNotice ? "Saved to Profile ✓" : "Save Itinerary"}
                </button>
              </div>
            </div>
          </section>

          {/* 3-Tier Comparison Strip */}
          <TierComparisonStrip
            tiers={plan.tiers}
            activeTier={activeTier}
            isMixed={isMixed}
            mixedTotalInr={mixedTotalPerPersonInr}
            travelers={plan.travelers}
            onSelectWholeTier={handleSelectWholeTier}
          />

          {/* Day-by-Day Mixable Timeline */}
          <DayItineraryTimeline
            days={plan.days}
            dayTierMap={dayTierMap}
            onChangeDayTier={handleChangeDayTier}
          />
        </div>
      </div>
    </main>
  );
}