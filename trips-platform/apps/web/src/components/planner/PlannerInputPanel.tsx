"use client";

import { useState, type FormEvent } from "react";
import { DESTINATION_PRESETS, VIBE_OPTIONS } from "./data";
import type { PlannerRequest, PlanTierKey, TripVibe } from "./types";

export function PlannerInputPanel({
  initialRequest,
  loading,
  onGenerate,
}: {
  initialRequest: PlannerRequest;
  loading: boolean;
  onGenerate: (req: PlannerRequest) => void;
}) {
  const [destination, setDestination] = useState(initialRequest.destination);
  const [days, setDays] = useState(initialRequest.days);
  const [travelers, setTravelers] = useState(initialRequest.travelers);
  const [vibe, setVibe] = useState<TripVibe>(initialRequest.vibe);
  const [preferredTier, setPreferredTier] = useState<PlanTierKey>(
    initialRequest.preferredTier
  );
  const [notes, setNotes] = useState(initialRequest.notes || "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onGenerate({
      destination: destination.trim() || "Spiti Valley",
      days,
      travelers,
      vibe,
      preferredTier,
      notes: notes.trim(),
    });
  };

  return (
    <aside className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="inline-flex h-[32px] items-center gap-2 rounded-full bg-white dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2f6bff] animate-pulse" />
          AI Trip Engine
        </span>
        <span className="text-[11.5px] font-medium text-[#8b919b]">
          3 Tiers · Instant
        </span>
      </div>

      <h1 className="mt-4 text-[28px] sm:text-[32px] font-medium leading-[1.08] tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
        Where are you{" "}
        <span className="font-serif italic font-semibold text-[#1b2236] dark:text-[#dfe5f3]">
          roaming next?
        </span>
      </h1>

      {/* Quick Preset Pills */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {DESTINATION_PRESETS.map((preset) => {
          const active = destination
            .toLowerCase()
            .includes(preset.label.split(",")[0].toLowerCase());
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setDestination(preset.label);
                setDays(preset.days);
                setVibe(preset.vibe);
              }}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-all ${
                active
                  ? "bg-[#0f141c] text-white dark:bg-[#eef0f4] dark:text-[#0b0e14]"
                  : "bg-white dark:bg-[#0b0e14] text-[#0f141c]/80 dark:text-[#eef0f4]/80 hover:bg-[#e7e8eb]"
              }`}
            >
              {preset.label.split(",")[0]}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {/* Destination Input */}
        <div>
          <label
            htmlFor="planner-dest"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]"
          >
            Destination or Circuit
          </label>
          <input
            id="planner-dest"
            type="text"
            placeholder="e.g., Spiti Valley, Meghalaya, Gokarna..."
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="h-[50px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
          />
        </div>

        {/* Days & Travelers Steppers */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-3.5 ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
              Duration
            </span>
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDays((d) => Math.max(2, d - 1))}
                aria-label="Decrease days"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[15px] font-semibold text-[#0f141c] dark:text-white hover:bg-[#0f141c] hover:text-white transition-colors"
              >
                −
              </button>
              <span className="text-[16px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                {days} {days === 1 ? "Day" : "Days"}
              </span>
              <button
                type="button"
                onClick={() => setDays((d) => Math.min(14, d + 1))}
                aria-label="Increase days"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[15px] font-semibold text-[#0f141c] dark:text-white hover:bg-[#0f141c] hover:text-white transition-colors"
              >
                +
              </button>
            </div>
          </div>

          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-3.5 ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
              Group Size
            </span>
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                aria-label="Decrease travelers"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[15px] font-semibold text-[#0f141c] dark:text-white hover:bg-[#0f141c] hover:text-white transition-colors"
              >
                −
              </button>
              <span className="text-[16px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                {travelers} {travelers === 1 ? "Solo" : "Pax"}
              </span>
              <button
                type="button"
                onClick={() => setTravelers((t) => Math.min(16, t + 1))}
                aria-label="Increase travelers"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[15px] font-semibold text-[#0f141c] dark:text-white hover:bg-[#0f141c] hover:text-white transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Vibe Pills */}
        <div>
          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
            Travel Vibe
          </span>
          <div className="flex flex-wrap gap-2">
            {VIBE_OPTIONS.map((opt) => {
              const selected = vibe === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setVibe(opt)}
                  className={`rounded-full px-3.5 py-2 text-[12px] font-medium transition-all ${
                    selected
                      ? "bg-[#2f6bff] text-white shadow-sm"
                      : "bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] hover:ring-[#0f141c]/30"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Default Tier Focus */}
        <div>
          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
            Default Plan Focus
          </span>
          <div className="grid grid-cols-3 rounded-full bg-white dark:bg-[#0b0e14] p-1 ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
            {(["budget", "balanced", "comfort"] as PlanTierKey[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreferredTier(t)}
                className={`rounded-full py-2 text-[12px] font-medium capitalize transition-colors ${
                  preferredTier === t
                    ? "bg-[#0f141c] text-white dark:bg-[#eef0f4] dark:text-[#0b0e14]"
                    : "text-[#8b919b] hover:text-[#0f141c] dark:hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Preferences */}
        <div>
          <label
            htmlFor="planner-notes"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]"
          >
            Pace or Must-Dos (Optional)
          </label>
          <input
            id="planner-notes"
            type="text"
            placeholder="e.g., Sunrise photography, vegetarian cafes, slow mornings"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="h-[46px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[13.5px] text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
          />
        </div>

        {/* Submit CTA (matching landing hero pill CTA) */}
        <button
          type="submit"
          disabled={loading}
          className="group relative flex h-[56px] w-full items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] text-[15px] font-medium text-white dark:text-[#0b0e14] shadow-[0_18px_40px_-18px_rgba(15,20,40,0.55)] transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:bg-[#2f6bff] hover:text-white disabled:opacity-60"
        >
          <span>{loading ? "Generating 3 plans..." : "Generate 3 AI Plans"}</span>
          <span
            aria-hidden="true"
            className="absolute right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:bg-white group-hover:text-[#0f141c]"
          >
            →
          </span>
        </button>
      </form>
    </aside>
  );
}