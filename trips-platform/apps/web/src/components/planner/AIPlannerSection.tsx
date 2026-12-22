"use client";

import { useEffect, useMemo, useState } from "react";
import { RipplePulseLoader } from "@/components/ui/ripple-pulse-loader";
import { DayItineraryTimeline } from "./DayItineraryTimeline";
import { PlannerInputPanel } from "./PlannerInputPanel";
import { TierComparisonStrip } from "./TierComparisonStrip";
import type {
  GeneratedTripPlan,
  PlannerRequest,
  PlanTierKey,
} from "./types";

const LOADING_QUIPS = [
  "Convincing mountain goats to share the best viewpoints...",
  "Filtering out tourist traps and overrated cafes...",
  "Negotiating imaginary discounts across 3 budget tiers...",
  "Pinning real coordinates so you don't end up in a cornfield...",
  "Packing virtual chai stops between long drives...",
];

function buildUniformDayMap(
  plan: GeneratedTripPlan | null,
  tier: PlanTierKey
): Record<number, PlanTierKey> {
  if (!plan) return {};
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
  onGeneratePlan: (
    req: PlannerRequest,
    onStatusChange?: (status: "QUEUED" | "RUNNING" | "DONE") => void
  ) => Promise<GeneratedTripPlan>;
  onSaveGuide?: (payload: {
    plan: GeneratedTripPlan;
    dayTierMap: Record<number, PlanTierKey>;
    totalPerPersonInr: number;
  }) => Promise<void> | void;
}) {
  const [plan, setPlan] = useState<GeneratedTripPlan | null>(null);
  const [activeTier, setActiveTier] = useState<PlanTierKey>("balanced");
  const [dayTierMap, setDayTierMap] = useState<Record<number, PlanTierKey>>({});
  const [loading, setLoading] = useState(false);
  const [jobStage, setJobStage] = useState<string | null>(null);
  const [quipIndex, setQuipIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  // Cycle witty travel lines while worker generates the 3 plans
  useEffect(() => {
    if (!loading) {
      setQuipIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setQuipIndex((i) => (i + 1) % LOADING_QUIPS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [loading]);

  const isMixed = useMemo(() => {
    const values = Object.values(dayTierMap);
    if (values.length === 0) return false;
    return !values.every((v) => v === values[0]);
  }, [dayTierMap]);

  const mixedTotalPerPersonInr = useMemo(() => {
    if (!plan) return 0;
    return plan.days.reduce((sum, day) => {
      const t = dayTierMap[day.day] || activeTier;
      return sum + day.variants[t].dayCostInr;
    }, 0);
  }, [plan, dayTierMap, activeTier]);

  const handleGenerate = async (req: PlannerRequest) => {
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    setJobStage("Dispatching your trip brief...");
    try {
      const nextPlan = await onGeneratePlan(req, (status) => {
        if (status === "QUEUED") setJobStage("Queued in AI engine...");
        if (status === "RUNNING") setJobStage("Crafting Budget, Balanced & Comfort routes...");
      });
      setPlan(nextPlan);
      setActiveTier(req.preferredTier);
      setDayTierMap(buildUniformDayMap(nextPlan, req.preferredTier));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate AI itinerary."
      );
    } finally {
      setLoading(false);
      setJobStage(null);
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
    if (!plan || saving) return;
    setError(null);
    setSaving(true);
    try {
      await onSaveGuide?.({
        plan,
        dayTierMap,
        totalPerPersonInr: mixedTotalPerPersonInr,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save itinerary to database."
      );
    } finally {
      setSaving(false);
    }
  };


  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    }
  };

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      {/* <header className="mx-auto flex max-w-[1380px] items-center justify-between px-4 py-6 sm:px-8">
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
      </header> */}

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
          {error && (
            <div
              role="alert"
              className="rounded-[20px] bg-red-500/10 px-5 py-4 text-[13.5px] font-medium text-red-600 dark:text-red-400 ring-1 ring-red-500/20"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[540px] flex-col items-center justify-center rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-10 text-center">
              <RipplePulseLoader />

              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#171c26] px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#2f6bff] shadow-xs">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#2f6bff]" />
                {jobStage || "Generating AI Trip"}
              </span>

              <h2 className="mt-4 max-w-lg text-[24px] sm:text-[28px] font-medium leading-[1.15] tracking-[-0.035em] text-[#0f141c] dark:text-[#eef0f4]">
                {LOADING_QUIPS[quipIndex]}
              </h2>

              <p className="mt-2 max-w-md text-[13.5px] text-[#8b919b]">
                Building Budget, Balanced, and Comfort blueprints with verified
                stops &amp; travel times. Usually takes 8–15 seconds.
              </p>
            </div>
          ) : !plan ? (
            <div className="flex min-h-[540px] flex-col items-center justify-center rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-white dark:bg-[#171c26] text-[#2f6bff] shadow-xs">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-7 w-7"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                </svg>
              </div>

              <span className="mt-5 rounded-full bg-white dark:bg-[#171c26] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
                Zero Plans Active · Zero Excuses
              </span>

              <h2 className="mt-4 max-w-xl text-[30px] sm:text-[36px] font-medium leading-[1.08] tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
                Your bags aren&apos;t going to{" "}
                <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#2f6bff] dark:text-[#b9c8ff]">
                  pack themselves.
                </span>
              </h2>

              <p className="mt-3 max-w-md text-[14px] leading-[1.55] text-[#8b919b]">
                Pick a destination, crew size, and vibe on the left, then hit{" "}
                <strong className="font-semibold text-[#0f141c] dark:text-[#eef0f4]">
                  Generate AI Trip
                </strong>{" "}
                to unlock 3 side-by-side itineraries you can mix day by day.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[12px] text-[#8b919b]">
                <span className="rounded-full bg-white dark:bg-[#171c26] px-3.5 py-1.5">
                  3 Budget Tiers
                </span>
                <span className="rounded-full bg-white dark:bg-[#171c26] px-3.5 py-1.5">
                  Day-by-Day Remixing
                </span>
                <span className="rounded-full bg-white dark:bg-[#171c26] px-3.5 py-1.5">
                  Verified Stops
                </span>
              </div>
            </div>
          ) : (
            <>
              {/* Result Banner */}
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
                      {savedNotice ? "Saved to Profile ✓" : "Save Custom Plan"}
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

              {/* Matching Live Creator Expeditions returned by GET /planner/requests/:id */}
              {plan.matchingTrips && plan.matchingTrips.length > 0 && (
                <section className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="rounded-full bg-white dark:bg-[#171c26] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                        Live Creator Departures
                      </span>
                      <h3 className="mt-2.5 text-[22px] font-medium tracking-[-0.03em]">
                        Rather join a group to{" "}
                        <span className="font-serif italic font-semibold">
                          {plan.destination}?
                        </span>
                      </h3>
                    </div>
                    <a
                      href={tripsHref}
                      className="text-[13px] font-semibold text-[#2f6bff] hover:underline"
                    >
                      View all →
                    </a>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {plan.matchingTrips.map((trip) => (
                      <a
                        key={trip.id}
                        href={`/trips/${trip.slug}`}
                        className="flex items-center justify-between rounded-[20px] bg-white dark:bg-[#0b0e14] p-4 transition-transform hover:-translate-y-0.5"
                      >
                        <div>
                          <div className="text-[15px] font-semibold">
                            {trip.title}
                          </div>
                          <div className="mt-0.5 text-[12px] text-[#8b919b]">
                            {new Date(trip.startDate).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                            })}{" "}
                            · {trip.slotsLeft} slots left
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[15px] font-semibold">
                            ₹{trip.pricePerSlotInr.toLocaleString("en-IN")}
                          </div>
                          <div className="text-[11px] text-[#2f6bff]">
                            0% fee
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
