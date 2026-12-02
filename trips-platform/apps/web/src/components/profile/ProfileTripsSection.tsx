"use client";

import { useState } from "react";
import type { UserBookedTrip, UserSavedItinerary } from "./types";

export function ProfileTripsSection({
  savedItineraries,
  bookedTrips,
  plannerHref = "/planner",
  tripsHref = "/trips",
}: {
  savedItineraries: UserSavedItinerary[];
  bookedTrips: UserBookedTrip[];
  plannerHref?: string;
  tripsHref?: string;
}) {
  const [tab, setTab] = useState<"itineraries" | "bookings">("itineraries");

  return (
    <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-7 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex h-[32px] items-center rounded-full bg-white dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
            Your Journeys
          </span>
          <h2 className="mt-3 text-[24px] font-medium tracking-[-0.035em] text-[#0f141c] dark:text-[#eef0f4]">
            Saved plans &amp;{" "}
            <span className="font-serif italic font-semibold text-[#1b2236] dark:text-[#dfe5f3]">
              expeditions.
            </span>
          </h2>
        </div>

        {/* Sliding Pill Tab Switcher */}
        <div
          className="relative grid grid-cols-2 rounded-full bg-white dark:bg-[#0b0e14] p-1.5 ring-1 ring-[#e7e8eb] dark:ring-[#222836]"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "itineraries"}
            onClick={() => setTab("itineraries")}
            className={`rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors ${
              tab === "itineraries"
                ? "bg-[#0f141c] text-white dark:bg-[#eef0f4] dark:text-[#0b0e14]"
                : "text-[#8b919b] hover:text-[#0f141c] dark:hover:text-white"
            }`}
          >
            AI Itineraries ({savedItineraries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bookings"}
            onClick={() => setTab("bookings")}
            className={`rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors ${
              tab === "bookings"
                ? "bg-[#0f141c] text-white dark:bg-[#eef0f4] dark:text-[#0b0e14]"
                : "text-[#8b919b] hover:text-[#0f141c] dark:hover:text-white"
            }`}
          >
            Booked Trips ({bookedTrips.length})
          </button>
        </div>
      </div>

      {tab === "itineraries" ? (
        <div className="mt-6 space-y-3">
          {savedItineraries.length === 0 ? (
            <div className="rounded-[22px] bg-white dark:bg-[#0b0e14] p-8 text-center">
              <p className="text-[14px] text-[#8b919b]">
                No saved AI itineraries yet.
              </p>
              <a
                href={plannerHref}
                className="mt-4 inline-flex h-[44px] items-center rounded-full bg-[#0f141c] px-6 text-[13px] font-medium text-white"
              >
                Generate your first AI trip
              </a>
            </div>
          ) : (
            savedItineraries.map((item) => (
              <a
                key={item.id}
                href={`/guides/${item.slug}`}
                className="group flex flex-col justify-between gap-4 rounded-[22px] bg-white dark:bg-[#0b0e14] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(15,20,40,0.35)] sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3 py-1 text-[11px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                      {item.destination}
                    </span>
                    <span className="rounded-full bg-[#2f6bff]/12 px-3 py-1 text-[11px] font-semibold text-[#2f6bff]">
                      {item.tier}
                    </span>
                    <span className="text-[12px] text-[#8b919b]">
                      Updated {item.updatedAt}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4] group-hover:text-[#2f6bff] transition-colors">
                    {item.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <div className="text-[16px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                      {item.estimatedCost}
                    </div>
                    <div className="text-[12px] text-[#8b919b]">
                      {item.days} days
                    </div>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[#0f141c] dark:text-white transition-colors group-hover:bg-[#0f141c] group-hover:text-white">
                    →
                  </span>
                </div>
              </a>
            ))
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {bookedTrips.length === 0 ? (
            <div className="rounded-[22px] bg-white dark:bg-[#0b0e14] p-8 text-center">
              <p className="text-[14px] text-[#8b919b]">
                You haven&apos;t reserved a creator-led expedition yet.
              </p>
              <a
                href={tripsHref}
                className="mt-4 inline-flex h-[44px] items-center rounded-full bg-[#0f141c] px-6 text-[13px] font-medium text-white"
              >
                Explore Creator Trips
              </a>
            </div>
          ) : (
            bookedTrips.map((trip) => (
              <a
                key={trip.id}
                href={`/trips/${trip.slug}`}
                className="group flex flex-col justify-between gap-4 rounded-[22px] bg-white dark:bg-[#0b0e14] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(15,20,40,0.35)] sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        trip.status === "Confirmed"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      {trip.status}
                    </span>
                    <span className="text-[12px] text-[#8b919b]">
                      Hosted by {trip.creatorName}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4] group-hover:text-[#2f6bff] transition-colors">
                    {trip.title}
                  </h3>
                  <p className="mt-0.5 text-[12.5px] text-[#8b919b]">
                    Departs {trip.startDate} · {trip.days}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-[16px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                    {trip.price}
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[#0f141c] dark:text-white transition-colors group-hover:bg-[#0f141c] group-hover:text-white">
                    →
                  </span>
                </div>
              </a>
            ))
          )}
        </div>
      )}
    </section>
  );
}