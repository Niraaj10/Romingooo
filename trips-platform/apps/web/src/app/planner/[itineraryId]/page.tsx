"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RipplePulseLoader } from "@/components/ui/ripple-pulse-loader";
import {
  plannerApi,
} from "@/lib/api/planner";
import { useAuthStore } from "@/store/useAuthStore";
import { SavedItineraryDetail } from "@/components/planner";

export default function SavedItineraryDetailPage({
  params,
}: {
  params: Promise<{ itineraryId: string }>;
}) {
  const { itineraryId } = use(params);
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  const [itinerary, setItinerary] = useState<SavedItineraryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    plannerApi
      .getSavedItineraryById(itineraryId)
      .then((data) => {
        if (!cancelled) setItinerary(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load this saved itinerary."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, itineraryId]);

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleDelete = async () => {
    if (!itinerary || deleting) return;
    setDeleting(true);
    try {
      await plannerApi.deleteSavedItinerary(itinerary.id);
      router.replace("/profile");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete itinerary."
      );
      setDeleting(false);
    }
  };

  const estimatedRange = (() => {
    if (!itinerary) return "Custom";
    const min = itinerary.totalCostMinInr ?? 0;
    const max = itinerary.totalCostMaxInr ?? min;
    if (min > 0 && max > 0 && min !== max) {
      return `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`;
    }
    const single = min || max;
    return single > 0 ? `₹${single.toLocaleString("en-IN")}` : "Custom";
  })();

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-[1160px] items-center justify-between px-4 py-6 sm:px-8">
        <a
          href="/"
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
            href="/profile"
            className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#e7e8eb]"
          >
            ← Back to Profile
          </a>
          <a
            href="/planner"
            className="inline-flex h-[40px] items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-4 text-[12.5px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
          >
            + New AI Trip
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-[1160px] space-y-6 px-4 pb-24 sm:px-8">
        {loading ? (
          <div className="flex min-h-[460px] flex-col items-center justify-center rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-10 text-center">
            <RipplePulseLoader />
            <p className="mt-5 text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              Unfolding your saved blueprint...
            </p>
          </div>
        ) : error || !itinerary ? (
          <div className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-10 text-center">
            <span className="rounded-full bg-red-500/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-red-600">
              Unavailable
            </span>
            <h1 className="mt-4 text-[26px] font-medium tracking-[-0.03em]">
              {error || "Saved itinerary not found"}
            </h1>
            <p className="mt-2 text-[14px] text-[#8b919b]">
              This blueprint may have been deleted or belongs to another account.
            </p>
            <a
              href="/profile"
              className="mt-6 inline-flex h-[44px] items-center justify-center rounded-full bg-[#0f141c] px-6 text-[13px] font-medium text-white transition-colors hover:bg-[#2f6bff]"
            >
              Return to Profile
            </a>
          </div>
        ) : (
          <>
            {/* Editorial Light Header Card */}
            <section className="relative overflow-hidden rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-7 sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2f6bff]/10 blur-3xl"
              />

              <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-[32px] items-center rounded-full bg-white dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
                      {itinerary.source === "CUSTOM"
                        ? "Custom Mix"
                        : itinerary.style || "Saved Blueprint"}
                    </span>
                    <span className="rounded-full bg-[#2f6bff] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                      {itinerary.daysCount}{" "}
                      {itinerary.daysCount === 1 ? "Day" : "Days"} ·{" "}
                      {itinerary.destination}
                    </span>
                    <span className="text-[12px] text-[#8b919b]">
                      Saved{" "}
                      {new Date(itinerary.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h1 className="mt-3 text-[30px] sm:text-[40px] font-medium leading-[1.08] tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
                    {itinerary.title}{" "}
                    <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#2f6bff] dark:text-[#b9c8ff]">
                      itinerary.
                    </span>
                  </h1>

                  <p className="mt-2.5 max-w-2xl text-[14px] leading-[1.55] text-[#8b919b]">
                    {itinerary.summary ||
                      `Customized ${itinerary.daysCount}-day route across ${itinerary.destination} with verified stops and estimated local costs.`}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex h-[44px] items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] px-5 text-[13px] font-medium text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] transition-colors hover:bg-[#0f141c] hover:text-white"
                  >
                    {copied ? "Link copied!" : "Copy link"}
                  </button>

                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="inline-flex h-[44px] items-center justify-center rounded-full bg-red-500/10 px-5 text-[13px] font-medium text-red-600 dark:text-red-400 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50"
                  >
                    {deleting ? "Removing..." : "Remove plan"}
                  </button>
                </div>
              </div>

              {/* Summary Strip */}
              <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-[#e7e8eb] dark:border-[#222836] pt-6 sm:grid-cols-3">
                <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
                  <div className="text-[22px] font-medium tracking-[-0.03em]">
                    {itinerary.destination}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#8b919b]">
                    Destination
                  </div>
                </div>

                <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
                  <div className="text-[22px] font-medium tracking-[-0.03em]">
                    {itinerary.days.reduce((sum, d) => sum + d.stops.length, 0)}{" "}
                    Stops
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#8b919b]">
                    Across {itinerary.daysCount} Days
                  </div>
                </div>

                <div className="col-span-2 rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5 sm:col-span-1">
                  <div className="text-[22px] font-medium tracking-[-0.03em] text-[#2f6bff]">
                    {estimatedRange}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#8b919b]">
                    Estimated Budget
                  </div>
                </div>
              </div>
            </section>

            {/* Day-by-Day Cards */}
            <div className="space-y-5">
              {itinerary.days.map((day) => {
                const dayCost = day.stops.reduce(
                  (sum, s) => sum + Number(s.costEstimateInr ?? 0),
                  0
                );

                return (
                  <section
                    key={day.id}
                    className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <span className="rounded-full bg-white dark:bg-[#171c26] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#2f6bff]">
                          Day {day.dayNumber}
                        </span>
                        <h2 className="mt-2.5 text-[22px] font-medium tracking-[-0.03em]">
                          {day.title}
                        </h2>
                        {day.notes && (
                          <p className="mt-1 text-[13px] text-[#8b919b]">
                            {day.notes}
                          </p>
                        )}
                      </div>

                      {dayCost > 0 && (
                        <div className="rounded-full bg-white dark:bg-[#0b0e14] px-4 py-2 text-[13px] font-semibold self-start sm:self-center">
                          Day Est. ₹{dayCost.toLocaleString("en-IN")}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 space-y-3">
                      {day.stops.map((stop, idx) => (
                        <div
                          key={stop.id}
                          className="flex flex-col justify-between gap-3 rounded-[20px] bg-white dark:bg-[#0b0e14] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[11px] font-semibold text-[#0f141c] dark:text-[#eef0f4]">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[12px] font-semibold text-[#2f6bff]">
                                  {stop.startTime || "Flexible"}
                                </span>
                                {stop.durationMin && (
                                  <span className="text-[11.5px] text-[#8b919b]">
                                    · {stop.durationMin} mins
                                  </span>
                                )}
                                {stop.verified && (
                                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                                    Verified
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">
                                {stop.name}
                              </h3>
                              {stop.notes && (
                                <p className="mt-0.5 text-[13px] text-[#8b919b]">
                                  {stop.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                            {stop.lat != null && stop.lng != null && (
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${stop.lat},${stop.lng}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3.5 py-1.5 text-[11.5px] font-medium hover:bg-[#0f141c] hover:text-white transition-colors"
                              >
                                Map ↗
                              </a>
                            )}
                            <span className="text-[14px] font-semibold">
                              {stop.costEstimateInr && stop.costEstimateInr > 0
                                ? `₹${stop.costEstimateInr.toLocaleString("en-IN")}`
                                : "Free"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
