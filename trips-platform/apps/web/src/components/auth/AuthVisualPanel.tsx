"use client";

import { useEffect, useState } from "react";
import { DEFAULT_ASSET_BASE } from "../landing/data";

const HIGHLIGHTS = [
  {
    badge: "AI Trip Engine",
    title: "Three tailored plans",
    italic: "in seconds.",
    desc: "Compare Budget, Balanced & Comfort itineraries, mix days across plans, and save shareable guides.",
    stat: "0% Commission",
    statLabel: "Direct creator WhatsApp booking",
  },
  {
    badge: "Creator Expeditions",
    title: "Small-group journeys",
    italic: "led by explorers.",
    desc: "Join vetted travel creators across Spiti, Meghalaya, Udaipur & Gokarna with live slot tracking.",
    stat: "100+ Routes",
    statLabel: "Verified across India",
  },
];

export function AuthVisualPanel({
  assetBase = DEFAULT_ASSET_BASE,
  homeHref = "/",
}: {
  assetBase?: string;
  homeHref?: string;
}) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setSlide((s) => (s + 1) % HIGHLIGHTS.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, []);

  const current = HIGHLIGHTS[slide];

  return (
    <div className="relative hidden lg:flex lg:w-[48%] xl:w-[50%] flex-col justify-between overflow-hidden rounded-[30px] bg-[#1b2236] p-10 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)] select-none">
      {/* Background image matching the landing hero */}
      <img
        src={`${assetBase}hero.webp`}
        alt="Snow peaks at dawn above dark forested ridges"
        className="absolute inset-0 h-full w-full object-cover object-[50%_68%] scale-105 transition-transform duration-[2400ms] ease-out"
      />

      {/* Atmospheric gradient overlay matching .hj-hero-tint */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(20,36,96,0.42) 0%, rgba(15,20,40,0.18) 42%, rgba(8,12,28,0.72) 78%, rgba(6,9,20,0.92) 100%)",
        }}
      />

      {/* Top bar: Brand mark + Live status pill */}
      <div className="relative z-10 flex items-center justify-between">
        <a
          href={homeHref}
          className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-white transition-opacity hover:opacity-85"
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

        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-md ring-1 ring-white/25">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2f6bff] animate-pulse" />
          {current.badge}
        </span>
      </div>

      {/* Bottom editorial card with frosted glassmorphism */}
      <div className="relative z-10 space-y-6">
        <div className="space-y-3">
          <h2 className="text-[36px] xl:text-[42px] font-medium leading-[1.06] tracking-[-0.04em] text-white">
            {current.title}{" "}
            <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#b9c8ff]">
              {current.italic}
            </span>
          </h2>
          <p className="max-w-md text-[14.5px] leading-[1.5] text-white/80">
            {current.desc}
          </p>
        </div>

        {/* Frosted stat & switcher footer */}
        <div className="flex items-center justify-between rounded-[22px] bg-white/12 px-5 py-4 backdrop-blur-md ring-1 ring-white/20">
          <div>
            <div className="text-[18px] font-semibold tracking-[-0.03em] text-white">
              {current.stat}
            </div>
            <div className="text-[12px] text-white/70">{current.statLabel}</div>
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Highlights">
            {HIGHLIGHTS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-500 ${
                  idx === slide
                    ? "w-7 bg-white"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}