"use client";

import type { PlannerDay, PlanTierKey } from "./types";

const TAG_STYLES: Record<string, string> = {
  Stay: "bg-[#0e1422] text-white dark:bg-[#2f6bff] dark:text-white",
  Transit: "bg-[#2f6bff]/12 text-[#2f6bff]",
  Activity: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  Food: "bg-amber-500/12 text-amber-700 dark:text-amber-400",
};

export function DayItineraryTimeline({
  days,
  dayTierMap,
  onChangeDayTier,
}: {
  days: PlannerDay[];
  dayTierMap: Record<number, PlanTierKey>;
  onChangeDayTier: (dayNumber: number, tier: PlanTierKey) => void;
}) {
  return (
    <div className="space-y-4">
      {days.map((dayItem) => {
        const selectedTier = dayTierMap[dayItem.day] || "balanced";
        const variant = dayItem.variants[selectedTier];

        return (
          <article
            key={dayItem.day}
            className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-7 transition-all"
          >
            {/* Day Header + Per-Day Tier Mixer */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#e7e8eb] dark:border-[#222836] pb-5 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex h-7 items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-3.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-white dark:text-[#0b0e14]">
                    Day 0{dayItem.day}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#8b919b]">
                    Est. ₹{variant.dayCostInr.toLocaleString("en-IN")} / person
                  </span>
                </div>

                <h3 className="mt-2.5 text-[20px] sm:text-[22px] font-semibold tracking-[-0.03em] text-[#0f141c] dark:text-[#eef0f4]">
                  {dayItem.headline}
                </h3>
              </div>

              {/* Mix Days Across Plans Switcher */}
              <div className="flex items-center gap-2 self-start lg:self-center">
                <span className="hidden sm:inline text-[11px] font-medium text-[#8b919b]">
                  Mix tier:
                </span>
                <div className="inline-flex rounded-full bg-white dark:bg-[#0b0e14] p-1 ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
                  {(["budget", "balanced", "comfort"] as PlanTierKey[]).map(
                    (tierKey) => (
                      <button
                        key={tierKey}
                        type="button"
                        onClick={() => onChangeDayTier(dayItem.day, tierKey)}
                        className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium capitalize transition-colors ${
                          selectedTier === tierKey
                            ? "bg-[#2f6bff] text-white"
                            : "text-[#8b919b] hover:text-[#0f141c] dark:hover:text-white"
                        }`}
                      >
                        {tierKey}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Stay & Transit Meta Strip */}
            <div className="mt-4 flex flex-wrap gap-2.5 text-[12.5px]">
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#0b0e14] px-3.5 py-1.5 text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
                <span className="font-semibold text-[#8b919b]">Stay:</span>
                <span className="font-medium">{variant.stayName}</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#0b0e14] px-3.5 py-1.5 text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
                <span className="font-semibold text-[#8b919b]">Transit:</span>
                <span className="font-medium">{variant.transitNote}</span>
              </div>
            </div>

            {/* Timeline Stops */}
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              {variant.stops.map((stop, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-[20px] bg-white dark:bg-[#0b0e14] p-4 ring-1 ring-[#e7e8eb]/80 dark:ring-[#222836]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold tracking-[0.02em] text-[#8b919b]">
                        {stop.time}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          TAG_STYLES[stop.tag] || "bg-[#f2f3f5] text-[#0f141c]"
                        }`}
                      >
                        {stop.tag}
                      </span>
                    </div>

                    <h4 className="mt-2.5 text-[15px] font-semibold leading-[1.3] tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                      {stop.title}
                    </h4>
                    <p className="mt-1.5 text-[12.5px] leading-[1.45] text-[#8b919b]">
                      {stop.detail}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#f2f3f5] dark:border-[#171c26] pt-2.5 text-[11.5px]">
                    <span className="text-[#8b919b]">{stop.area}</span>
                    <span className="font-semibold text-[#0f141c] dark:text-[#eef0f4]">
                      ₹{stop.costInr.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}