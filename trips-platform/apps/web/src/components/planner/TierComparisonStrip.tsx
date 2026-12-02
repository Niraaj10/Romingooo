"use client";

import type { PlanTierKey, PlanTierSummary } from "./types";

export function TierComparisonStrip({
  tiers,
  activeTier,
  isMixed,
  mixedTotalInr,
  travelers,
  onSelectWholeTier,
}: {
  tiers: Record<PlanTierKey, PlanTierSummary>;
  activeTier: PlanTierKey;
  isMixed: boolean;
  mixedTotalInr: number;
  travelers: number;
  onSelectWholeTier: (tier: PlanTierKey) => void;
}) {
  const ordered: PlanTierSummary[] = [
    tiers.budget,
    tiers.balanced,
    tiers.comfort,
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8b919b]">
          Compare 3 AI Tiers — Click a tier or mix individual days below
        </span>
        {isMixed && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f6bff]/12 px-3.5 py-1 text-[11.5px] font-semibold text-[#2f6bff]">
            Custom Mixed Plan · ₹{mixedTotalInr.toLocaleString("en-IN")}/person
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {ordered.map((tier) => {
          const isSelected = !isMixed && activeTier === tier.key;
          const groupTotal = tier.totalPerPersonInr * travelers;

          return (
            <button
              key={tier.key}
              type="button"
              onClick={() => onSelectWholeTier(tier.key)}
              className={`group relative flex flex-col justify-between rounded-[26px] p-5 text-left transition-all duration-300 ${
                isSelected
                  ? "bg-[#0e1422] text-white shadow-[0_24px_50px_-22px_rgba(15,20,40,0.5)] ring-2 ring-[#2f6bff]"
                  : "bg-[#f3f4f6] dark:bg-[#141922] text-[#0f141c] dark:text-[#eef0f4] hover:bg-[#e7e8eb]/75 dark:hover:bg-[#1a2234]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[17px] font-semibold tracking-[-0.02em]">
                    {tier.label}
                  </span>
                  {tier.recommended ? (
                    <span className="rounded-full bg-[#2f6bff] px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-white">
                      Recommended
                    </span>
                  ) : isSelected ? (
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-white">
                      Active
                    </span>
                  ) : null}
                </div>

                <p
                  className={`mt-1.5 text-[12.5px] leading-[1.4] ${
                    isSelected ? "text-white/75" : "text-[#8b919b]"
                  }`}
                >
                  {tier.tagline}
                </p>
              </div>

              <div className="mt-5 border-t border-current/10 pt-3.5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[22px] font-semibold tracking-[-0.03em]">
                      ₹{tier.totalPerPersonInr.toLocaleString("en-IN")}
                    </span>
                    <span
                      className={`ml-1 text-[11.5px] ${
                        isSelected ? "text-white/65" : "text-[#8b919b]"
                      }`}
                    >
                      / person
                    </span>
                  </div>
                  {travelers > 1 && (
                    <span
                      className={`text-[11.5px] font-medium ${
                        isSelected ? "text-[#b9c8ff]" : "text-[#8b919b]"
                      }`}
                    >
                      ₹{groupTotal.toLocaleString("en-IN")} total
                    </span>
                  )}
                </div>

                <div
                  className={`mt-2 flex flex-wrap gap-1.5 text-[11px] ${
                    isSelected ? "text-white/80" : "text-[#0f141c]/75 dark:text-[#eef0f4]/75"
                  }`}
                >
                  <span
                    className={`rounded-full px-2.5 py-0.5 ${
                      isSelected ? "bg-white/12" : "bg-white dark:bg-[#0b0e14]"
                    }`}
                  >
                    {tier.stayStyle}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 ${
                      isSelected ? "bg-white/12" : "bg-white dark:bg-[#0b0e14]"
                    }`}
                  >
                    {tier.transitStyle}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}