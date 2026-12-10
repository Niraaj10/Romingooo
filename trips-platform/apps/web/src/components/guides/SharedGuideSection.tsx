"use client";

import { useState } from "react";
import type { SharedGuideRecord } from "./types";

const TAG_STYLES: Record<string, string> = {
  Stay: "bg-[#0e1422] text-white dark:bg-[#2f6bff] dark:text-white",
  Transit: "bg-[#2f6bff]/12 text-[#2f6bff]",
  Activity: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  Food: "bg-amber-500/12 text-amber-700 dark:text-amber-400",
};

export default function SharedGuideSection({
  guide,
  homeHref = "/",
  plannerHref = "/planner",
  tripsHref = "/trips",
}: {
  guide: SharedGuideRecord;
  homeHref?: string;
  plannerHref?: string;
  tripsHref?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-4 py-6 sm:px-8">
        <a
          href={homeHref}
          className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em]"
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
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium hover:bg-[#e7e8eb]"
          >
            {copied ? "Link copied ✓" : "Copy share link"}
          </button>
          <a
            href={`${plannerHref}?remix=${encodeURIComponent(guide.slug)}`}
            className="inline-flex h-[40px] items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-4 text-[12.5px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
          >
            Remix in AI Planner
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] space-y-6 px-4 pb-24 sm:px-8">
        {/* Dark Navy Guide Cover Header */}
        <section className="relative overflow-hidden rounded-[30px] bg-[#0e1422] p-7 sm:p-11 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2f6bff]/25 blur-3xl"
          />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/12 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ring-1 ring-white/20">
                  Shared AI Guide · {guide.plan.region}
                </span>
                <span className="rounded-full bg-[#2f6bff] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em]">
                  {guide.selectedTierLabel} Tier
                </span>
                <span className="text-[12px] text-white/60">
                  {guide.viewsCount} views · {guide.createdAt}
                </span>
              </div>

              <h1 className="mt-3.5 text-[32px] sm:text-[46px] font-medium leading-[1.06] tracking-[-0.04em]">
                {guide.title}{" "}
                <span className="font-serif italic font-semibold text-[#b9c8ff]">
                  ({guide.plan.daysCount} days)
                </span>
              </h1>

              <p className="mt-3 text-[14.5px] leading-[1.55] text-white/75">
                {guide.plan.summary}
              </p>

              {/* Author Pill */}
              <div className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pl-2 pr-4 text-[12.5px] backdrop-blur-md">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2f6bff] text-[10px] font-semibold">
                  {guide.authorName[0]}
                </span>
                <span>
                  Curated by <strong>{guide.authorName}</strong>
                  {guide.authorHandle ? ` (${guide.authorHandle})` : ""}
                </span>
              </div>
            </div>

            {/* Budget Summary Box */}
            <div className="shrink-0 rounded-[24px] bg-white/10 p-5 backdrop-blur-md ring-1 ring-white/20 lg:w-64">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Estimated Total
              </div>
              <div className="mt-1 text-[32px] font-semibold tracking-[-0.04em]">
                ₹{guide.totalPerPersonInr.toLocaleString("en-IN")}
              </div>
              <div className="text-[12px] text-white/70">
                per person · {guide.plan.daysCount} days
              </div>

              <a
                href={`${plannerHref}?remix=${encodeURIComponent(guide.slug)}`}
                className="mt-4 flex h-[44px] w-full items-center justify-center rounded-full bg-white text-[13px] font-semibold text-[#0f141c] transition-colors hover:bg-[#2f6bff] hover:text-white"
              >
                Customize This Plan →
              </a>
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Read-Only Day-by-Day Route */}
          <div className="space-y-4 lg:col-span-8">
            {guide.plan.days.map((dayItem) => {
              const tierKey = guide.dayTierMap[dayItem.day] || "balanced";
              const variant = dayItem.variants[tierKey];

              return (
                <article
                  key={dayItem.day}
                  className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e7e8eb] dark:border-[#222836] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-3.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-white dark:text-[#0b0e14]">
                          Day 0{dayItem.day}
                        </span>
                        <span className="rounded-full bg-[#2f6bff]/12 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#2f6bff]">
                          {tierKey}
                        </span>
                      </div>
                      <h2 className="mt-2.5 text-[20px] font-semibold tracking-[-0.03em]">
                        {dayItem.headline}
                      </h2>
                    </div>

                    <div className="text-right">
                      <div className="text-[15px] font-semibold">
                        ₹{variant.dayCostInr.toLocaleString("en-IN")}
                      </div>
                      <div className="text-[11px] text-[#8b919b]">est. / pax</div>
                    </div>
                  </div>

                  {/* Stay & Transit Pills */}
                  <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
                    <span className="rounded-full bg-white dark:bg-[#0b0e14] px-3.5 py-1.5">
                      <strong className="text-[#8b919b]">Stay:</strong>{" "}
                      {variant.stayName}
                    </span>
                    <span className="rounded-full bg-white dark:bg-[#0b0e14] px-3.5 py-1.5">
                      <strong className="text-[#8b919b]">Transit:</strong>{" "}
                      {variant.transitNote}
                    </span>
                  </div>

                  {/* Stops */}
                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                    {variant.stops.map((stop, i) => (
                      <div
                        key={i}
                        className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-[#8b919b]">
                            {stop.time}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                              TAG_STYLES[stop.tag] || ""
                            }`}
                          >
                            {stop.tag}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[14.5px] font-semibold leading-[1.3]">
                          {stop.title}
                        </h3>
                        <p className="mt-1 text-[12px] text-[#8b919b]">
                          {stop.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right Sidebar: Field Notes & Creator Upsell */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6">
              <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
                Field Notes
              </span>
              <h3 className="mt-3 text-[21px] font-medium tracking-[-0.03em]">
                Packing &amp;{" "}
                <span className="font-serif italic font-semibold">
                  route tips.
                </span>
              </h3>

              <ul className="mt-4 space-y-3 text-[13.5px] leading-[1.5] text-[#0f141c]/85 dark:text-[#eef0f4]/85">
                {guide.packingTips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-[18px] bg-white dark:bg-[#0b0e14] p-3.5"
                  >
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2f6bff]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[28px] bg-[#0e1422] p-6 text-white">
              <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                Prefer a Group?
              </span>
              <h3 className="mt-3 text-[22px] font-medium leading-[1.15] tracking-[-0.03em]">
                Join a creator-led batch to{" "}
                <span className="font-serif italic font-semibold text-[#b9c8ff]">
                  {guide.plan.destination}.
                </span>
              </h3>
              <p className="mt-2 text-[13px] text-white/70">
                Travel with vetted explorers and book directly on WhatsApp with
                zero platform fees.
              </p>
              <a
                href={tripsHref}
                className="mt-5 flex h-[46px] w-full items-center justify-center rounded-full bg-white text-[13.5px] font-semibold text-[#0f141c] transition-colors hover:bg-[#2f6bff] hover:text-white"
              >
                Browse Creator Trips →
              </a>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
