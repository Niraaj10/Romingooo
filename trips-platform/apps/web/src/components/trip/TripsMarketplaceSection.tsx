"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { LANDING_CSS } from "../landing/styles";
import { TripSheet } from "../landing/TripSheet";
import { useReducedMotion } from "../landing/hook";
import type { FeaturedTrip, SheetRect } from "../landing/types";
import { DEFAULT_ASSET_BASE } from "./data";
// Static data commented out in favor of live DB trips:
// import { CREATOR_EXPEDITIONS } from "./data";
import { TripCatalogCard } from "./TripCatalogCard";
import type { CreatorExpedition, ExpeditionCategory } from "./types";
import { RipplePulseLoader } from "../ui/ripple-pulse-loader";

const CATEGORIES: ExpeditionCategory[] = [
  "All",
  "Himalayas",
  "Northeast",
  "Coastal",
  "Heritage",
];

interface RawPublicTrip {
  id: string;
  slug: string;
  title: string;
  destination: string;
  description?: string;
  startDate: string;
  endDate: string;
  pricePerSlotInr: number;
  totalSlots?: number;
  slotsLeft: number;
  coverUrl?: string | null;
  creatorHandle?: string;
  difficulty?: string | null;
  inclusions?: string[];
  exclusions?: string[];
  media?: { url: string }[];
  creator?: {
    handle?: string;
    bio?: string | null;
    whatsappNumber?: string | null;
    followers?: number | null;
    user?: { name?: string | null };
  };
  itineraries?: {
    days?: { dayNumber: number; title: string; notes?: string | null }[];
  }[];
}


function mapRawTripToExpedition(raw: RawPublicTrip): CreatorExpedition {
  const start = raw.startDate ? new Date(raw.startDate) : null;
  const end = raw.endDate ? new Date(raw.endDate) : null;
  const days =
    start && end
      ? Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1)
      : 4;

  const regionLower = (raw.destination ?? "").toLowerCase();
  const inferredCategory: ExpeditionCategory = regionLower.includes("goa") ||
    regionLower.includes("gokarna") ||
    regionLower.includes("coast")
    ? "Coastal"
    : regionLower.includes("meghalaya") || regionLower.includes("assam") || regionLower.includes("sikkim")
    ? "Northeast"
    : regionLower.includes("udaipur") || regionLower.includes("jaipur") || regionLower.includes("rajasthan")
    ? "Heritage"
    : "Himalayas";

  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    region: raw.destination,
    category: inferredCategory,
    difficulty: (raw.difficulty as CreatorExpedition["difficulty"]) || "Moderate",
    nextDeparture: start
      ? start.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
      : "Upcoming",
    days,
    priceInr: Number(raw.pricePerSlotInr ?? 0),
    spotsLeft: Number(raw.slotsLeft ?? raw.totalSlots ?? 0),
    totalSpots: Number(raw.totalSlots ?? 12),
    summary:
      raw.description?.slice(0, 140) ||
      "Verified creator-led small-group expedition with direct WhatsApp booking.",
    image: raw.coverUrl || raw.media?.[0]?.url || "",
    inclusions: raw.inclusions ?? [],
    exclusions: raw.exclusions ?? [],
    creator: {
      name: raw.creator?.user?.name || raw.creator?.handle || "Verified Creator",
      handle: raw.creator?.handle || "romingooo",
      bio: raw.creator?.bio || "Verified Romingooo expedition host.",
      whatsappNumber: raw.creator?.whatsappNumber || "",
      followers: raw.creator?.followers ? String(raw.creator.followers) : "10K+",
      tripsLed: 1,
    },
    itinerary: (raw.itineraries?.[0]?.days ?? []).map((d) => ({
      day: d.dayNumber,
      title: d.title,
      detail: d.notes || "",
    })),
    highlights:
    (raw.inclusions && raw.inclusions.length > 0
      ? raw.inclusions
      : (raw.itineraries?.[0]?.days ?? []).map((d) => d.title)
    ).slice(0, 4),
  };
}

function toFeaturedTrip(
  trip: CreatorExpedition & {
    pricePerSlotInr?: number;
    coverUrl?: string | null;
    startDate?: string;
    endDate?: string;
    description?: string;
    slotsLeft?: number;
    totalSlots?: number;
    destination?: string;
  }
): FeaturedTrip {
  const rawPrice = Number(trip.priceInr ?? trip.pricePerSlotInr ?? 0);
  const img = trip.image || trip.coverUrl || "";
  const isFullUrl = /^https?:\/\//i.test(img);

  const start = trip.startDate ? new Date(trip.startDate) : null;
  const end = trip.endDate ? new Date(trip.endDate) : null;
  const days =
    trip.days ??
    (start && end
      ? Math.max(
          1,
          Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
        )
      : 4);

  const spotsLeft = trip.spotsLeft ?? trip.slotsLeft ?? 0;
  const totalSpots = trip.totalSpots ?? trip.totalSlots ?? 12;

  return {
    id: trip.id,
    slug: trip.slug,
    name: trip.title,
    price: `₹${rawPrice.toLocaleString("en-IN")}`,
    blurb:
      trip.summary ||
      trip.description?.slice(0, 140) ||
      "Verified creator-led small-group expedition.",
    start:
      trip.nextDeparture ||
      (start
        ? start.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "Upcoming"),
    days: `${days} Days`,
    season: trip.category || "All",
    group: `${spotsLeft}/${totalSpots} slots left`,
    peak: trip.region || trip.destination || "India",
    imageKey: isFullUrl ? img : img.replace(/\.webp$/i, ""),
    plan: (trip.itinerary ?? []).map((step) => step.title),
  };
}


export default function TripsMarketplaceSection({
  expeditions,
  assetBase = DEFAULT_ASSET_BASE,
  plannerHref = "/planner",
}: {
  expeditions?: CreatorExpedition[];
  assetBase?: string;
  homeHref?: string;
  plannerHref?: string;
  creatorHref?: string;
}) {
  const reduced = useReducedMotion();
  const [liveTrips, setLiveTrips] = useState<CreatorExpedition[]>(
    expeditions ?? []
    // Static fallback commented out:
    // expeditions ?? CREATOR_EXPEDITIONS
  );
  const [loading, setLoading] = useState(!expeditions);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState<ExpeditionCategory>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "spots">(
    "featured"
  );
  const [sheet, setSheet] = useState<null | { i: number; from: SheetRect }>(
    null
  );
  const cardEls = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (expeditions) {
      setLiveTrips(expeditions);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    apiRequest<RawPublicTrip[] | { items?: RawPublicTrip[] }>("/trips", {
      method: "GET",
    })
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res) ? res : res?.items ?? [];
        setLiveTrips(list.map(mapRawTripToExpedition));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load trips.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [expeditions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = liveTrips.filter((exp) => {
      const matchesCat = category === "All" || exp.category === category;
      const matchesQuery =
        !q ||
        exp.title.toLowerCase().includes(q) ||
        exp.region.toLowerCase().includes(q) ||
        exp.creator.name.toLowerCase().includes(q) ||
        exp.creator.handle.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === "spots") {
      return [...list].sort((a, b) => a.spotsLeft - b.spotsLeft);
    }
    return list;
  }, [liveTrips, category, query, sortBy]);

  const rectOf = (el: HTMLElement | null | undefined): SheetRect | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  const activeTrip = sheet ? filtered[sheet.i] : null;
  const activeIsFullUrl = activeTrip
    ? /^https?:\/\//i.test(activeTrip.image)
    : false;

  return (
    <main className="hj-root min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <style>{LANDING_CSS}</style>

      {/* Hero Editorial Header */}
      <section className="mx-auto max-w-[1340px] px-4 pt-2 pb-6 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex h-[34px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
              Creator Expeditions · Direct WhatsApp Booking
            </span>
            <h1 className="mt-4 text-[38px] sm:text-[54px] font-medium leading-[1.03] tracking-[-0.045em] text-[#0f141c] dark:text-[#eef0f4]">
              Small-group journeys{" "}
              <span className="font-serif italic font-semibold tracking-[-0.025em] text-[#1b2236] dark:text-[#dfe5f3]">
                led by explorers.
              </span>
            </h1>
          </div>

          <p className="max-w-md text-[14.5px] leading-[1.5] text-[#8b919b]">
            Every itinerary is built and hosted by vetted Indian travel creators.
            Book directly on WhatsApp with live slot counts and zero middleman
            markup.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors ${
                  category === cat
                    ? "bg-[#0f141c] text-white dark:bg-[#eef0f4] dark:text-[#0b0e14]"
                    : "bg-white dark:bg-[#0b0e14] text-[#0f141c]/80 dark:text-[#eef0f4]/80 hover:bg-[#e7e8eb]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              type="search"
              placeholder="Search destination or creator..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-[42px] w-full sm:w-64 rounded-full bg-white dark:bg-[#0b0e14] px-4 text-[13px] text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
            />

            <select
              aria-label="Sort expeditions"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price-asc" | "spots")
              }
              className="h-[42px] rounded-full bg-white dark:bg-[#0b0e14] px-4 text-[13px] font-medium text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="spots">Filling Fastest</option>
            </select>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="mx-auto max-w-[1340px] px-4 pb-24 sm:px-8">
        {loading ? (
          <div className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-14 text-center text-[14px] text-[#8b919b]">
            {/* Loading live expeditions... */}
            <RipplePulseLoader />
          </div>
        ) : error ? (
          <div className="rounded-[30px] bg-red-500/10 p-8 text-center text-[14px] font-medium text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-14 text-center">
            <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
              No matching expeditions found
            </h2>
            <p className="mt-2 text-[14px] text-[#8b919b]">
              Try clearing your search or generate a custom itinerary in the AI
              Planner.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCategory("All");
                  setQuery("");
                }}
                className="h-[44px] rounded-full bg-white px-5 text-[13px] font-medium text-[#0f141c]"
              >
                Reset filters
              </button>
              <a
                href={plannerHref}
                className="inline-flex h-[44px] items-center rounded-full bg-[#0f141c] px-6 text-[13px] font-medium text-white"
              >
                Build custom AI trip
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((trip, i) => (
              <TripCatalogCard
                key={trip.id}
                trip={trip}
                assetBase={assetBase}
                hidden={sheet?.i === i}
                onOpenAction={(el) => {
                  cardEls.current[i] = el;
                  const r = rectOf(el);
                  if (r) setSheet({ i, from: r });
                }}
              />
            ))}
          </div>
        )}
      </section>

      {sheet && activeTrip && (
        <TripSheet
          tour={toFeaturedTrip(activeTrip)}
          index={sheet.i}
          total={filtered.length}
          from={sheet.from}
          base={activeIsFullUrl ? "" : assetBase}
          reduced={reduced}
          getRect={() => rectOf(cardEls.current[sheet.i] ?? null)}
          onClosed={() => setSheet(null)}
        />
      )}
    </main>
  );
}
