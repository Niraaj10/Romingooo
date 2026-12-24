"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Arrow } from "./Icons";

export interface HowItWorksSectionProps {
  plannerHref?: string;
  tripsHref?: string;
  className?: string;
  style?: CSSProperties;
}

type PathKey = "ai" | "creator";

interface StepItem {
  num: string;
  title: string;
  desc: string;
  tag: string;
  icon: ReactNode;
}

const PATH_DATA: Record<
  PathKey,
  {
    badge: string;
    ctaLabel: string;
    ctaMeta: string;
    steps: StepItem[];
  }
> = {
  ai: {
    badge: "30-second itinerary",
    ctaLabel: "Build my AI trip now",
    ctaMeta: "Free · Custom budget & pace",
    steps: [
      {
        num: "01",
        title: "Pick your vibe",
        desc: "Set solo or group travel, preferred pace, budget, and trip mood—mountains, beaches, or heritage.",
        tag: "Vibe & Budget",
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
          </svg>
        ),
      },
      {
        num: "02",
        title: "Generate instantly",
        desc: "Our AI builds a day-wise route with realistic transit times, hidden gems, and stay suggestions in 30 seconds.",
        tag: "AI Route Engine",
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v3m0 12v3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12M3 12h3m12 0h3M5.64 18.36l2.12-2.12m8.48-8.48 2.12-2.12" />
            <circle cx="12" cy="12" r="3.5" />
          </svg>
        ),
      },
      {
        num: "03",
        title: "Travel friction-free",
        desc: "Interactive maps, daily schedules, and shared group checklists stay synced on your phone throughout the trip.",
        tag: "Synced Maps",
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z" />
            <path d="M9 3v15M15 6v15" />
          </svg>
        ),
      },
    ],
  },
  creator: {
    badge: "Verified departures",
    ctaLabel: "Explore creator trips",
    ctaMeta: "Curated small batches · India",
    steps: [
      {
        num: "01",
        title: "Pick your vibe",
        desc: "Browse upcoming creator-hosted batches across Spiti, Meghalaya, Udaipur, and Gokarna matched to your style.",
        tag: "Curated Groups",
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        ),
      },
      {
        num: "02",
        title: "Join a departure",
        desc: "Check transparent day-wise plans, creator ratings, and included stays—then lock your seat in one tap.",
        tag: "Instant Booking",
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
            <circle cx="12" cy="12" r="10" />
          </svg>
        ),
      },
      {
        num: "03",
        title: "Travel friction-free",
        desc: "Meet fellow travelers, follow your verified local host, and focus purely on the experience—zero spreadsheet stress.",
        tag: "Hosted End-to-End",
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        ),
      },
    ],
  },
};

const HIW_MOTION_CSS = `
@keyframes hiwCardIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
.hiw-card-anim {
  animation: hiwCardIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.hiw-toggle-track {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 999px;
}
.hiw-toggle-thumb {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: calc(50% - 4px);
  border-radius: 999px;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
  z-index: 0;
}
.hiw-toggle-track[data-path="creator"] .hiw-toggle-thumb {
  transform: translateX(100%);
}
.hiw-tab-btn {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
`;

export function HowItWorksSection({
  plannerHref = "/planner",
  tripsHref = "/trips",
  className,
  style,
}: HowItWorksSectionProps) {
  const [path, setPath] = useState<PathKey>("ai");
  const active = PATH_DATA[path];
  const ctaHref = path === "ai" ? plannerHref : tripsHref;

  return (
    <section
      className={
        "mx-auto w-full max-w-[1340px] px-4 py-20 sm:px-8 text-[#0f141c] dark:text-[#eef0f4]" +
        (className ? " " + className : "")
      }
      style={style}
      aria-label="How Romingooo works"
      data-spy="how"
      id="hj-how-it-works"
    >
      <style>{HIW_MOTION_CSS}</style>

      {/* Section Header */}
      <div className="mb-8 flex flex-col items-center gap-3.5 text-center sm:mb-10" data-rv="">
        <span className="hj-pill inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2f6bff]" aria-hidden="true" />
          <span>How It Works</span>
        </span>
        <h2 className="hj-h2">
          Two ways to travel,{" "}
          <span className="hj-serif">three simple steps.</span>
        </h2>
        <p className="max-w-[48ch] text-[15px] leading-[1.65] text-[#6b7280] dark:text-[#9ca3af]">
          Build an instant custom itinerary with AI or join a verified
          creator-led group departure—synced end to end.
        </p>
      </div>

      {/* Interactive 2-Path Segmented Toggle */}
      <div
        className="mb-8 flex justify-center sm:mb-10"
        data-rv=""
        style={{ "--rd": "80ms" } as CSSProperties}
      >
        <div
          className="hiw-toggle-track bg-[#f3f4f6] ring-1 ring-[#e5e7eb] dark:bg-[#141922] dark:ring-[#222836]"
          data-path={path}
          role="tablist"
          aria-label="Choose your travel path"
        >
          <span
            className="hiw-toggle-thumb bg-[#0f141c] shadow-sm dark:bg-[#eef0f4]"
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            aria-selected={path === "ai"}
            onClick={() => setPath("ai")}
            className={`hiw-tab-btn rounded-full px-5 py-2.5 text-[13px] font-medium sm:px-6 ${
              path === "ai"
                ? "!text-white dark:!text-[#0b0e14]"
                : "!text-[#525866] dark:!text-[#9ca3af]"
            }`}
          >
            AI Trip Planner
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={path === "creator"}
            onClick={() => setPath("creator")}
            className={`hiw-tab-btn rounded-full px-5 py-2.5 text-[13px] font-medium sm:px-6 ${
              path === "creator"
                ? "!text-white dark:!text-[#0b0e14]"
                : "!text-[#525866] dark:!text-[#9ca3af]"
            }`}
          >
            Creator Expeditions
          </button>
        </div>
      </div>

      {/* 3-Step Visual Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3" key={path}>
        {active.steps.map((step, k) => (
          <article
            key={step.num}
            style={{ animationDelay: `${k * 70}ms` }}
            className="hiw-card-anim flex min-h-[230px] flex-col justify-between rounded-[26px] bg-[#f3f4f6] p-6 ring-1 ring-[#e7e8eb]/90 transition-all duration-300 hover:-translate-y-1 hover:ring-[#2f6bff]/40 dark:bg-[#141922] dark:ring-[#222836] sm:p-7"
          >
            <div>
              <div className="mb-7 flex items-center justify-between">
                <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-[#2f6bff]">
                  {step.num}
                </span>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0f141c] ring-1 ring-[#e5e7eb] dark:bg-[#1c222f] dark:text-[#eef0f4] dark:ring-[#2a3142]">
                  {step.icon}
                </span>
              </div>
              <h3 className="text-[21px] font-semibold tracking-[-0.025em] text-[#0f141c] dark:text-[#eef0f4]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#525866] dark:text-[#9ca3af]">
                {step.desc}
              </p>
            </div>
            <span className="mt-6 inline-flex self-start rounded-full bg-white px-3 py-1 text-[11px] font-medium tracking-[0.03em] text-[#0f141c] ring-1 ring-[#e5e7eb] dark:bg-[#1c222f] dark:text-[#eef0f4] dark:ring-[#2a3142]">
              {step.tag}
            </span>
          </article>
        ))}
      </div>

      {/* Bottom Action Strip */}
      <div
        className="mt-5 flex flex-col items-start justify-between gap-4 rounded-[22px] bg-[#0f141c] px-6 py-4 ring-1 ring-[#0f141c] dark:bg-[#171c26] dark:ring-[#262e3e] sm:flex-row sm:items-center"
        data-rv=""
        style={{ "--rd": "160ms" } as CSSProperties}
      >
        <div className="flex flex-wrap items-center gap-3 text-[13.5px] text-white/80">
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-white">
            {active.badge}
          </span>
          <span>{active.ctaMeta}</span>
        </div>
        <Link
          href={ctaHref}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold !text-[#0f141c] transition-colors hover:bg-[#2f6bff] hover:!text-white sm:w-auto"
        >
          <span>{active.ctaLabel}</span>
          <Arrow />
        </Link>
      </div>
    </section>
  );
}

export default HowItWorksSection;
