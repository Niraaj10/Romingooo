"use client";

import { useMemo, useState } from "react";
import { CREATOR_EXPEDITIONS, DEFAULT_ASSET_BASE } from "./data";
import { TripCatalogCard } from "./TripCatalogCard";
import type { CreatorExpedition, ExpeditionCategory } from "./types";

const CATEGORIES: ExpeditionCategory[] = [
  "All",
  "Himalayas",
  "Northeast",
  "Coastal",
  "Heritage",
];

export default function TripsMarketplaceSection({
  expeditions = CREATOR_EXPEDITIONS,
  assetBase = DEFAULT_ASSET_BASE,
  homeHref = "/",
  plannerHref = "/planner",
  creatorHref = "/creator/apply",
}: {
  expeditions?: CreatorExpedition[];
  assetBase?: string;
  homeHref?: string;
  plannerHref?: string;
  creatorHref?: string;
}) {
  const [category, setCategory] = useState<ExpeditionCategory>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "spots">(
    "featured"
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = expeditions.filter((exp) => {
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
  }, [expeditions, category, query, sortBy]);

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Navbar */}
      <header className="mx-auto flex max-w-[1340px] items-center justify-between px-4 py-6 sm:px-8">
        <a
          href={homeHref}
          className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]"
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
          <a
            href={plannerHref}
            className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#e7e8eb]"
          >
            AI Planner
          </a>
          <a
            href={creatorHref}
            className="hidden sm:inline-flex h-[40px] items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-4 text-[12.5px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
          >
            Host a Trip
          </a>
        </div>
      </header>

      {/* Hero Editorial Header */}
      <section className="mx-auto max-w-[1340px] px-4 pt-2 pb-10 sm:px-8">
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
          {/* Category Pills */}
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

          {/* Search + Sort */}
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
        {filtered.length === 0 ? (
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
            {filtered.map((trip) => (
              <TripCatalogCard
                key={trip.id}
                trip={trip}
                assetBase={assetBase}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}