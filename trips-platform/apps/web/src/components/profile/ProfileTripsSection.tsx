"use client";

import { useState } from "react";
import type { UserBookedTrip, UserSavedItinerary } from "./types";

export function ProfileTripsSection({
  savedItineraries,
  bookedTrips,
  plannerHref = "/planner",
  tripsHref = "/trips",
  onRemoveItinerary,
}: {
  savedItineraries: UserSavedItinerary[];
  bookedTrips: UserBookedTrip[];
  plannerHref?: string;
  tripsHref?: string;
  onRemoveItinerary?: (id: string) => Promise<void> | void;
}) {
  const [activeTab, setActiveTab] = useState<"itineraries" | "bookings">(
    "itineraries"
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!onRemoveItinerary || deletingId) return;
    setDeletingId(id);
    try {
      await onRemoveItinerary(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-7 sm:p-8">
      {/* Header + Pill Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex h-[32px] items-center rounded-full bg-white dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
            Activity &amp; Plans
          </span>
          <h2 className="mt-3 text-[24px] font-medium tracking-[-0.035em] text-[#0f141c] dark:text-[#eef0f4]">
            Your{" "}
            <span className="font-serif italic font-semibold text-[#1b2236] dark:text-[#dfe5f3]">
              trips &amp; blueprints.
            </span>
          </h2>
        </div>

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Profile trip tabs"
          className="inline-flex rounded-full bg-white dark:bg-[#0b0e14] p-1.5 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "itineraries"}
            onClick={() => setActiveTab("itineraries")}
            className={`rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors ${activeTab === "itineraries"
                ? "bg-[#0f141c] dark:bg-[#eef0f4] text-white dark:text-[#0b0e14]"
                : "text-[#8b919b] hover:text-[#0f141c] dark:hover:text-white"
              }`}
          >
            Saved AI Plans ({savedItineraries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "bookings"}
            onClick={() => setActiveTab("bookings")}
            className={`rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors ${activeTab === "bookings"
                ? "bg-[#0f141c] dark:bg-[#eef0f4] text-white dark:text-[#0b0e14]"
                : "text-[#8b919b] hover:text-[#0f141c] dark:hover:text-white"
              }`}
          >
            Booked Trips ({bookedTrips.length})
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "itineraries" ? (
          savedItineraries.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#0b0e14] p-8 text-center">
              <p className="text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                No saved AI itineraries yet
              </p>
              <p className="mt-1 text-[13px] text-[#8b919b]">
                Generate a 3-tier trip plan in seconds and save your custom mix
                here.
              </p>
              <a
                href={plannerHref}
                className="mt-5 inline-flex h-[44px] items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
              >
                Open AI Planner
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              {savedItineraries.map((item) => {
                const isDeleting = deletingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-[22px] bg-white dark:bg-[#0b0e14] p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#2f6bff]/12 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#2f6bff]">
                          {item.tier}
                        </span>
                        <span className="text-[12px] text-[#8b919b]">
                          {item.destination} · {item.days} Days
                        </span>
                      </div>
                      <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[12px] text-[#8b919b]">
                        Est. {item.estimatedCost} · Saved {item.updatedAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                      <a
                        href={`${plannerHref}/${encodeURIComponent(item.id)}`}
                        className="inline-flex h-[38px] items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#0f141c] hover:text-white"
                      >
                        Open
                      </a>

                      {onRemoveItinerary && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex h-[38px] items-center justify-center rounded-full bg-red-500/10 px-4 text-[12.5px] font-medium text-red-600 dark:text-red-400 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50"
                        >
                          {isDeleting ? "Removing..." : "Remove"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : bookedTrips.length === 0 ? (
          <div className="rounded-[24px] bg-white dark:bg-[#0b0e14] p-8 text-center">
            <p className="text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              No booked group trips yet
            </p>
            <p className="mt-1 text-[13px] text-[#8b919b]">
              Explore upcoming creator-hosted departures with 0% platform fee.
            </p>
            <a
              href={tripsHref}
              className="mt-5 inline-flex h-[44px] items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
            >
              Browse Trips
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {bookedTrips.map((trip) => (
              <article
                key={trip.id}
                className="flex flex-col justify-between gap-4 rounded-[22px] bg-white dark:bg-[#0b0e14] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-white dark:text-[#0b0e14]">
                      {trip.status}
                    </span>
                    <span className="text-[12px] text-[#8b919b]">
                      {trip.startDate} · {trip.days} · Hosted by {trip.creatorName}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
                    {trip.title}
                  </h3>
                  <p className="mt-1 text-[12px] text-[#8b919b]">
                    {trip.price}
                  </p>
                </div>

                <a
                  href={`/trips/${trip.slug}`}
                  className="inline-flex h-[38px] items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#0f141c] hover:text-white self-start sm:self-center"
                >
                  View Trip
                </a>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
