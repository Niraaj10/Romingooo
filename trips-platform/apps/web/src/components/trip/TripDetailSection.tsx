"use client";

import { useState } from "react";
import { buildWhatsAppBookingUrl, DEFAULT_ASSET_BASE } from "./data";
import type { CreatorExpedition } from "./types";

export interface PrismaTripCost {
  id?: string;
  category?: string;
  label: string;
  amountInr: number;
  included: boolean;
}

export interface PrismaTripMedia {
  id?: string;
  url: string;
  alt?: string | null;
}

export interface PrismaItineraryStop {
  id?: string;
  name: string;
  startTime?: string | null;
  notes?: string | null;
}

export interface PrismaItineraryDay {
  id?: string;
  dayNumber: number;
  title: string;
  notes?: string | null;
  stops?: PrismaItineraryStop[];
}

export interface PrismaItinerary {
  id?: string;
  days?: PrismaItineraryDay[];
}

export type TripDetailData = CreatorExpedition & {
  id?: string;
  creatorId?: string;
  slug?: string;
  destination?: string;
  startDate?: string | Date;
  endDate?: string | Date;
  description?: string;
  pricePerSlotInr?: number;
  totalSlots?: number;
  slotsLeft?: number;
  bookingDeadline?: string | Date | null;
  difficulty?: string | null;
  fitnessLevel?: string | null;
  inclusions?: string[];
  exclusions?: string[];
  safetyNotes?: string | null;
  termsText?: string | null;
  status?: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "CLOSED" | "REJECTED" | string;
  reviewNote?: string | null;
  publishedAt?: string | Date | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  costs?: PrismaTripCost[];
  media?: PrismaTripMedia[];
  itineraries?: PrismaItinerary[];
  _count?: { events?: number };
};

function resolveImageUrl(src: string | undefined, assetBase: string): string {
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
  return `${assetBase}${src}`;
}

function formatDate(val: string | Date | null | undefined): string {
  if (!val) return "";
  const d = typeof val === "string" ? new Date(val) : val;
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusBadgeStyle(status?: string): string {
  switch (status) {
    case "PUBLISHED":
      return "bg-emerald-500/20 text-emerald-300";
    case "PENDING_REVIEW":
      return "bg-amber-500/20 text-amber-300";
    case "REJECTED":
      return "bg-red-500/20 text-red-300";
    case "CLOSED":
      return "bg-zinc-500/25 text-zinc-300";
    default:
      return "bg-white/15 text-white/80";
  }
}

export default function TripDetailSection({
  trip,
  assetBase = DEFAULT_ASSET_BASE,
  tripsHref = "/trips",
}: {
  trip: TripDetailData;
  assetBase?: string;
  tripsHref?: string;
}) {
  const [seats, setSeats] = useState(1);

  // Normalize Prisma vs UI fields
  const destination = trip.destination || trip.region;
  const pricePerSlot = trip.pricePerSlotInr ?? trip.priceInr;
  const totalSlots = trip.totalSlots ?? trip.totalSpots;
  const slotsLeft = trip.slotsLeft ?? trip.spotsLeft;
  const startLabel = formatDate(trip.startDate) || trip.nextDeparture;
  const endLabel = formatDate(trip.endDate);
  const deadlineLabel = formatDate(trip.bookingDeadline);
  const publishedLabel = formatDate(trip.publishedAt);
  const updatedLabel = formatDate(trip.updatedAt);

  const heroSrc = resolveImageUrl(
    trip.media?.[0]?.url || trip.image,
    assetBase
  );
  const gallery = (trip.media ?? [])
    .map((m) => resolveImageUrl(m.url, assetBase))
    .filter((u) => u && u !== heroSrc);

  // Prefer Prisma `itineraries[0].days` (with nested stops), fall back to `trip.itinerary`
  const richDays: PrismaItineraryDay[] =
    trip.itineraries?.[0]?.days && trip.itineraries[0].days.length > 0
      ? trip.itineraries[0].days
      : (trip.itinerary ?? []).map((step) => ({
          dayNumber: step.day,
          title: step.title,
          notes: step.detail,
          stops: [],
        }));

  const baseWhatsappUrl = buildWhatsAppBookingUrl(trip);
  const whatsappUrl = baseWhatsappUrl.includes("?")
    ? `${baseWhatsappUrl}${encodeURIComponent(
        `\nSeats requested: ${seats} (Total: ₹${(
          pricePerSlot * seats
        ).toLocaleString("en-IN")})`
      )}`
    : baseWhatsappUrl;

  const totalInr = pricePerSlot * seats;
  const filledPct =
    totalSlots > 0
      ? Math.min(100, Math.max(0, ((totalSlots - slotsLeft) / totalSlots) * 100))
      : 0;

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <div className="mx-auto max-w-[1300px] px-4 pb-24 sm:px-8">
        {/* Top Back Link + Meta */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <a
            href={tripsHref}
            className="inline-flex h-9 items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium hover:bg-[#e7e8eb]"
          >
            ← All Expeditions
          </a>
          <span className="text-[12.5px] font-medium text-[#8b919b]">
            {destination}
            {trip.difficulty ? ` · ${trip.difficulty}` : ""}
            {trip.fitnessLevel ? ` · ${trip.fitnessLevel}` : ""}
          </span>
        </div>

        {/* Review Note Banner (if rejected or flagged by admin) */}
        {trip.reviewNote && (
          <div className="mb-4 rounded-[18px] bg-amber-500/10 px-5 py-3.5 text-[13px] text-amber-800 dark:text-amber-300 ring-1 ring-amber-500/20">
            <span className="font-semibold">Review Note:</span> {trip.reviewNote}
          </div>
        )}

        {/* Full-Width Rounded Hero Banner */}
        <div className="relative h-[380px] sm:h-[460px] w-full overflow-hidden rounded-[30px] bg-[#1b2236]">
          {heroSrc && (
            <img
              src={heroSrc}
              alt={trip.title}
              className="h-full w-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080c1c]/90 via-[#080c1c]/30 to-transparent"
          />

          <div className="absolute bottom-7 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 text-white">
            <div className="flex flex-wrap items-center gap-2">
              {trip.status && (
                <span
                  className={`rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] backdrop-blur-md ${statusBadgeStyle(
                    trip.status
                  )}`}
                >
                  {trip.status.replace(/_/g, " ")}
                </span>
              )}
              {trip.category && (
                <span className="rounded-full bg-white/15 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] backdrop-blur-md">
                  {trip.category}
                </span>
              )}
              <span className="rounded-full bg-[#2f6bff] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                {trip.days} Days · {startLabel}
                {endLabel ? ` → ${endLabel}` : ""}
              </span>
              {trip.difficulty && (
                <span className="rounded-full bg-white/15 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] backdrop-blur-md">
                  {trip.difficulty}
                </span>
              )}
            </div>

            <h1 className="mt-3 max-w-3xl text-[32px] sm:text-[48px] font-medium leading-[1.05] tracking-[-0.045em]">
              {trip.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[14.5px] leading-[1.5] text-white/80">
              {trip.summary || trip.description}
            </p>
          </div>
        </div>

        {/* Optional Gallery Strip (`TripMedia`) */}
        {gallery.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {gallery.slice(0, 4).map((imgUrl, idx) => (
              <div
                key={idx}
                className="h-32 sm:h-40 overflow-hidden rounded-[20px] bg-[#f3f4f6] dark:bg-[#141922]"
              >
                <img
                  src={imgUrl}
                  alt={`${trip.title} gallery ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Two-Column Detail & Sticky Booking Widget */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column */}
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

              <div className="flex shrink-0 gap-4 border-t border-[#e7e8eb] dark:border-[#1f2633] pt-3 sm:border-t-0 sm:pt-0 text-right">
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

            {/* Key Trip Specs Grid (all Prisma `Trip` scalars) */}
            <section className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-4">
              <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
                About This Expedition
              </span>

              {trip.description && (
                <p className="text-[14.5px] leading-[1.65] text-[#0f141c]/85 dark:text-[#eef0f4]/85 whitespace-pre-line">
                  {trip.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                    Destination
                  </div>
                  <div className="mt-1 text-[14px] font-medium">
                    {destination}
                  </div>
                </div>

                <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                    Dates
                  </div>
                  <div className="mt-1 text-[14px] font-medium">
                    {startLabel}
                    {endLabel ? ` – ${endLabel}` : ""}
                  </div>
                </div>

                <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                    Difficulty
                  </div>
                  <div className="mt-1 text-[14px] font-medium">
                    {trip.difficulty || "Not specified"}
                  </div>
                </div>

                <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                    Fitness Level
                  </div>
                  <div className="mt-1 text-[14px] font-medium">
                    {trip.fitnessLevel || "Not specified"}
                  </div>
                </div>

                <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                    Booking Deadline
                  </div>
                  <div className="mt-1 text-[14px] font-medium">
                    {deadlineLabel || "Open until full"}
                  </div>
                </div>

                <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                    Slots
                  </div>
                  <div className="mt-1 text-[14px] font-medium">
                    {slotsLeft} left of {totalSlots}
                  </div>
                </div>
              </div>
            </section>

            {/* Day-by-Day Route (`Itinerary` -> `ItineraryDay` -> `Stop`) */}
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
                {richDays.map((day) => (
                  <div
                    key={day.dayNumber}
                    className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-5 space-y-3"
                  >
                    <div className="flex gap-4">
                      <span className="flex h-8 w-16 shrink-0 items-center justify-center rounded-full bg-[#0f141c] text-[11px] font-semibold uppercase text-white">
                        Day {day.dayNumber}
                      </span>
                      <div>
                        <h3 className="text-[15.5px] font-semibold tracking-[-0.02em]">
                          {day.title}
                        </h3>
                        {day.notes && (
                          <p className="mt-1 text-[13px] text-[#8b919b]">
                            {day.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {day.stops && day.stops.length > 0 && (
                      <div className="ml-0 sm:ml-20 space-y-2 border-t border-[#e7e8eb] dark:border-[#1f2633] pt-3">
                        {day.stops.map((stop, sIdx) => (
                          <div
                            key={stop.id ?? sIdx}
                            className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]"
                          >
                            <div>
                              <span className="font-medium">{stop.name}</span>
                              {stop.notes && (
                                <span className="ml-2 text-[#8b919b]">
                                  — {stop.notes}
                                </span>
                              )}
                            </div>
                            {stop.startTime && (
                              <span className="rounded-full bg-[#f3f4f6] dark:bg-[#141922] px-2.5 py-0.5 text-[11px] font-medium text-[#8b919b]">
                                {stop.startTime}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions & Exclusions (`Trip.inclusions` / `Trip.exclusions`) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-6">
                <h3 className="text-[15px] font-semibold text-emerald-700 dark:text-emerald-400">
                  What&apos;s Included
                </h3>
                <ul className="mt-3 space-y-2 text-[13.5px] text-[#0f141c]/85 dark:text-[#eef0f4]/85">
                  {(trip.inclusions ?? []).map((inc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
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
                  {(trip.exclusions ?? []).map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8b919b]" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Detailed Cost Breakdown (`TripCost`) */}
            {trip.costs && trip.costs.length > 0 && (
              <section className="rounded-[28px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em]">
                  Cost Breakdown
                </h3>
                <div className="mt-4 divide-y divide-[#e7e8eb] dark:divide-[#1f2633]">
                  {trip.costs.map((c, idx) => (
                    <div
                      key={c.id ?? idx}
                      className="flex items-center justify-between gap-4 py-3 text-[13.5px]"
                    >
                      <div>
                        <span className="font-medium">{c.label}</span>
                        {c.category && (
                          <span className="ml-2 rounded-full bg-white dark:bg-[#0b0e14] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#8b919b]">
                            {c.category}
                          </span>
                        )}
                      </div>
                      <span
                        className={
                          c.included
                            ? "font-semibold text-emerald-600 dark:text-emerald-400"
                            : "font-medium text-[#8b919b]"
                        }
                      >
                        {c.included
                          ? "Included"
                          : c.amountInr > 0
                          ? `₹${c.amountInr.toLocaleString("en-IN")}`
                          : "Excluded"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Safety Notes & Cancellation Terms (`safetyNotes` / `termsText`) */}
            {(trip.safetyNotes || trip.termsText) && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {trip.safetyNotes && (
                  <div className="rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-6">
                    <h3 className="text-[15px] font-semibold">Safety Notes</h3>
                    <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#8b919b] whitespace-pre-line">
                      {trip.safetyNotes}
                    </p>
                  </div>
                )}
                {trip.termsText && (
                  <div className="rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-6">
                    <h3 className="text-[15px] font-semibold">
                      Booking &amp; Cancellation Terms
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#8b919b] whitespace-pre-line">
                      {trip.termsText}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Subtle Metadata Footer (`slug`, `publishedAt`, `updatedAt`, `events`) */}
            {(trip.slug || publishedLabel || updatedLabel || trip._count?.events !== undefined) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-2 text-[11.5px] text-[#8b919b]">
                {trip.slug && <span>Ref: {trip.slug}</span>}
                {publishedLabel && <span>Published: {publishedLabel}</span>}
                {updatedLabel && <span>Updated: {updatedLabel}</span>}
                {trip._count?.events !== undefined && (
                  <span>Activity events: {trip._count.events}</span>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Direct WhatsApp Booking Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[30px] bg-[#0e1422] p-7 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                  Live Slot Tracker
                </span>
                <span className="text-[12.5px] font-semibold text-[#b9c8ff]">
                  {slotsLeft} of {totalSlots} left
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#2f6bff]"
                  style={{ width: `${filledPct}%` }}
                />
              </div>

              <div className="mt-6">
                <div className="text-[34px] font-semibold tracking-[-0.04em]">
                  ₹{pricePerSlot.toLocaleString("en-IN")}
                  <span className="ml-1.5 text-[13px] font-normal text-white/65">
                    / person
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-white/65">
                  Departs {startLabel}
                  {endLabel ? ` – ${endLabel}` : ""} · 0% Romingooo commission
                </p>
                {deadlineLabel && (
                  <p className="mt-1 text-[12px] text-[#b9c8ff]">
                    Book before {deadlineLabel}
                  </p>
                )}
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
                      setSeats((s) => Math.min(Math.max(1, slotsLeft), s + 1))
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
