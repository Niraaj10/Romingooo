"use client";

import { useState } from "react";
import { buildWhatsAppBookingUrl, DEFAULT_ASSET_BASE } from "./data";
import type { CreatorExpedition } from "./types";

export default function TripDetailSection({
  trip,
  assetBase = DEFAULT_ASSET_BASE,
  tripsHref = "/trips",
}: {
  trip: CreatorExpedition;
  assetBase?: string;
  tripsHref?: string;
}) {
  const [seats, setSeats] = useState(1);
  const whatsappUrl = buildWhatsAppBookingUrl(trip);
  const totalInr = trip.priceInr * seats;

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      {/* <header className="mx-auto flex max-w-[1300px] items-center justify-between px-4 py-6 sm:px-8">
        <a
          href={tripsHref}
          className="inline-flex items-center gap-2 rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 py-2 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] hover:bg-[#e7e8eb]"
        >
          ← All Expeditions
        </a>

        <span className="text-[12.5px] font-medium text-[#8b919b]">
          {trip.region} · {trip.difficulty}
        </span>
      </header> */}

      <div className="mx-auto max-w-[1300px] px-4 pb-24 sm:px-8">
        {/* Full-Width Rounded Hero Banner */}
        <div className="relative h-[380px] sm:h-[460px] w-full overflow-hidden rounded-[30px] bg-[#1b2236]">
          <img
            src={`${assetBase}${trip.image}`}
            alt={trip.title}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080c1c]/90 via-[#080c1c]/30 to-transparent"
          />

          <div className="absolute bottom-7 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] backdrop-blur-md">
                {trip.category}
              </span>
              <span className="rounded-full bg-[#2f6bff] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                {trip.days} Days · Departs {trip.nextDeparture}
              </span>
            </div>

            <h1 className="mt-3 max-w-3xl text-[32px] sm:text-[48px] font-medium leading-[1.05] tracking-[-0.045em]">
              {trip.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[14.5px] leading-[1.5] text-white/80">
              {trip.summary}
            </p>
          </div>
        </div>

        {/* Two-Column Detail & Sticky Booking Widget */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Creator + Itinerary + Inclusions */}
          <div className="space-y-6 lg:col-span-8">
            {/* Creator Card */}
            <div className="flex flex-col justify-between gap-4 rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-[#0e1422] text-[18px] font-semibold text-white">
                  {trip.creator.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[17px] font-semibold tracking-[-0.02em]">
                      Hosted by {trip.creator.name}
                    </span>
                    <span className="rounded-full bg-[#2f6bff]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#2f6bff]">
                      Verified
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#8b919b]">
                    {trip.creator.bio}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-4 border-t border-[#e7e8eb] pt-3 sm:border-t-0 sm:pt-0 text-right">
                <div>
                  <div className="text-[16px] font-semibold">
                    {trip.creator.tripsLed}
                  </div>
                  <div className="text-[11px] text-[#8b919b]">Trips Led</div>
                </div>
                <div>
                  <div className="text-[16px] font-semibold">
                    {trip.creator.followers}
                  </div>
                  <div className="text-[11px] text-[#8b919b]">Community</div>
                </div>
              </div>
            </div>

            {/* Day-by-Day Route */}
            <section className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8">
              <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
                Expedition Route
              </span>
              <h2 className="mt-3 text-[26px] font-medium tracking-[-0.035em]">
                Day-by-day{" "}
                <span className="font-serif italic font-semibold">
                  itinerary.
                </span>
              </h2>

              <div className="mt-5 space-y-3">
                {trip.itinerary.map((step) => (
                  <div
                    key={step.day}
                    className="flex gap-4 rounded-[20px] bg-white dark:bg-[#0b0e14] p-4"
                  >
                    <span className="flex h-8 w-16 shrink-0 items-center justify-center rounded-full bg-[#0f141c] text-[11px] font-semibold uppercase text-white">
                      Day {step.day}
                    </span>
                    <div>
                      <h3 className="text-[15.5px] font-semibold tracking-[-0.02em]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[13px] text-[#8b919b]">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-6">
                <h3 className="text-[15px] font-semibold text-emerald-700 dark:text-emerald-400">
                  What&apos;s Included
                </h3>
                <ul className="mt-3 space-y-2 text-[13.5px] text-[#0f141c]/85 dark:text-[#eef0f4]/85">
                  {trip.inclusions.map((inc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-6">
                <h3 className="text-[15px] font-semibold text-[#8b919b]">
                  Not Included
                </h3>
                <ul className="mt-3 space-y-2 text-[13.5px] text-[#8b919b]">
                  {/* {trip.exclusions.map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8b919b]" />
                      <span>{exc}</span>
                    </li>
                  ))} */}

                  {(trip.exclusions ?? []).map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8b919b]" />
                      <span>{exc}</span>
                    </li>
                  ))}

                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Direct WhatsApp Booking Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-6 rounded-[30px] bg-[#0e1422] p-7 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                  Live Slot Tracker
                </span>
                <span className="text-[12.5px] font-semibold text-[#b9c8ff]">
                  {trip.spotsLeft} of {trip.totalSpots} left
                </span>
              </div>

              {/* Seat Progress Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#2f6bff]"
                  style={{
                    width: `${((trip.totalSpots - trip.spotsLeft) / trip.totalSpots) * 100
                      }%`,
                  }}
                />
              </div>

              <div className="mt-6">
                <div className="text-[34px] font-semibold tracking-[-0.04em]">
                  ₹{trip.priceInr.toLocaleString("en-IN")}
                  <span className="ml-1.5 text-[13px] font-normal text-white/65">
                    / person
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-white/65">
                  Next batch: {trip.nextDeparture} · 0% Romingooo commission
                </p>
              </div>

              {/* Seat Selector */}
              <div className="mt-6 flex items-center justify-between rounded-[18px] bg-white/10 px-4 py-3">
                <span className="text-[13px] font-medium">Travelers</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSeats((s) => Math.max(1, s - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[15px] font-semibold hover:bg-white hover:text-[#0f141c]"
                  >
                    −
                  </button>
                  <span className="w-4 text-center text-[15px] font-semibold">
                    {seats}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSeats((s) => Math.min(trip.spotsLeft, s + 1))
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[15px] font-semibold hover:bg-white hover:text-[#0f141c]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-[14px]">
                <span className="text-white/70">Total Payable to Host</span>
                <span className="text-[18px] font-semibold">
                  ₹{totalInr.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Direct WhatsApp CTA */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-white text-[14.5px] font-semibold text-[#0f141c] transition-transform duration-300 hover:-translate-y-0.5 hover:bg-[#2f6bff] hover:text-white"
              >
                Book on WhatsApp with {trip.creator.name.split(" ")[0]} →
              </a>

              <p className="mt-3 text-center text-[11.5px] text-white/55">
                Opens direct WhatsApp chat with pre-filled batch &amp; seat details.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}