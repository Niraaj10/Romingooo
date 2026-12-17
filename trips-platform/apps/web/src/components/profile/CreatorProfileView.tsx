"use client";

import { useEffect, useMemo, useState } from "react";
import { creatorsApi, type CreatorProfileRecord } from "@/lib/api/creators";
import type { HostedBatch } from "@/components/creator/types";

export function CreatorProfileView({
  user,
  onSignOut,
}: {
  user: { name?: string | null; email: string; createdAt?: string };
  onSignOut: () => void;
}) {
  const [profile, setProfile] = useState<CreatorProfileRecord | null>(null);
  const [batches, setBatches] = useState<HostedBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([creatorsApi.getMyProfile(), creatorsApi.listMyTrips()])
      .then(([p, trips]) => {
        if (cancelled) return;
        setProfile(p);
        setBatches(trips);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const liveCount = batches.filter(
      (b) => b.tripStatus === "PUBLISHED" || b.tripStatus === "SOLD_OUT"
    ).length;
    const totalBooked = batches.reduce((acc, b) => acc + b.bookedSeats, 0);
    const totalVolume = batches.reduce(
      (acc, b) => acc + b.bookedSeats * b.priceInr,
      0
    );
    return { liveCount, totalBooked, totalVolume };
  }, [batches]);

  const handleCopy = (slug: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/trips/${slug}`);
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 2000);
  };

  const displayName = user.name || "Creator";
  const initial = displayName[0]?.toUpperCase() || "C";
  const isVerified = profile?.status === "APPROVED";

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <div className="mx-auto max-w-[1260px] space-y-6 px-4 pb-24 sm:px-8">
        {/* Navy Creator Hero Card */}
        <section className="relative overflow-hidden rounded-[30px] bg-[#0e1422] p-7 sm:p-10 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2f6bff]/25 blur-3xl"
          />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-5">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[24px] bg-[#2f6bff] text-[28px] font-semibold shadow-lg">
                {initial}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                    Trip Creator
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                      isVerified
                        ? "bg-[#2f6bff] text-white"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {isVerified ? "● Verified Host" : "Verification Pending"}
                  </span>
                </div>
                <h1 className="mt-2.5 text-[32px] sm:text-[38px] font-medium leading-[1.08] tracking-[-0.04em]">
                  {displayName}{" "}
                  <span className="font-serif italic font-semibold text-[#b9c8ff]">
                    {profile?.handle ? `@${profile.handle}` : ""}
                  </span>
                </h1>
                <p className="mt-1 text-[13.5px] text-white/70">
                  {profile?.bio ||
                    "Hosting curated small-group expeditions with 0% commission."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/creator/dashboard"
                className="inline-flex h-[46px] items-center rounded-full bg-white px-6 text-[13.5px] font-semibold text-[#0f141c] transition-colors hover:bg-[#2f6bff] hover:text-white"
              >
                Open Creator Studio →
              </a>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-[46px] items-center rounded-full bg-white/12 px-5 text-[13px] font-medium text-white hover:bg-white/20"
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Creator KPI Strip */}
          <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em]">
                {stats.liveCount}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Live Departures
              </div>
            </div>
            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em]">
                {stats.totalBooked}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Seats Booked
              </div>
            </div>
            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em] text-[#b9c8ff]">
                ₹{stats.totalVolume.toLocaleString("en-IN")}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Direct Host Volume
              </div>
            </div>
            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em] text-emerald-400">
                ₹0
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Commission Taken
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column Details + Hosted Trips */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Creator Identity Card */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 lg:col-span-5">
            <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
              Host Profile
            </span>
            <h2 className="mt-3 text-[24px] font-medium tracking-[-0.035em]">
              Creator{" "}
              <span className="font-serif italic font-semibold">identity.</span>
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8b919b]">
                  Creator Handle
                </div>
                <div className="mt-1 text-[14px] font-semibold text-[#2f6bff]">
                  {profile?.handle ? `@${profile.handle}` : "Not set"}
                </div>
              </div>
              <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8b919b]">
                  WhatsApp Booking Line
                </div>
                <div className="mt-1 text-[14px] font-semibold">
                  {profile?.whatsappNumber
                    ? `+${profile.whatsappNumber}`
                    : "Not added"}
                </div>
              </div>
              <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8b919b]">
                  Community Followers
                </div>
                <div className="mt-1 text-[14px] font-semibold">
                  {profile?.followers
                    ? profile.followers.toLocaleString("en-IN")
                    : "—"}
                </div>
              </div>
              <div className="rounded-[18px] bg-white dark:bg-[#0b0e14] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8b919b]">
                  Account Email
                </div>
                <div className="mt-1 truncate text-[14px] font-semibold">
                  {user.email}
                </div>
              </div>
            </div>
          </section>

          {/* Right: Hosted Expeditions */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
                  Public Listings
                </span>
                <h2 className="mt-3 text-[24px] font-medium tracking-[-0.035em]">
                  Your{" "}
                  <span className="font-serif italic font-semibold">
                    expeditions.
                  </span>
                </h2>
              </div>
              <a
                href="/creator/dashboard"
                className="text-[13px] font-semibold text-[#2f6bff] hover:underline"
              >
                Manage all →
              </a>
            </div>

            {loading ? (
              <div className="mt-5 rounded-[22px] bg-white dark:bg-[#0b0e14] p-8 text-center text-[13.5px] text-[#8b919b]">
                Loading your departures...
              </div>
            ) : batches.length === 0 ? (
              <div className="mt-5 rounded-[22px] bg-white dark:bg-[#0b0e14] p-8 text-center">
                <p className="text-[15px] font-medium">
                  No expeditions published yet
                </p>
                <a
                  href="/creator/dashboard"
                  className="mt-4 inline-flex h-[42px] items-center rounded-full bg-[#0f141c] px-5 text-[13px] font-medium text-white hover:bg-[#2f6bff]"
                >
                  + Publish First Trip
                </a>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {batches.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white dark:bg-[#0b0e14] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#2f6bff]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#2f6bff]">
                          {b.tripStatus.replace("_", " ")}
                        </span>
                        <span className="text-[12px] text-[#8b919b]">
                          {b.region} · {b.days} Days
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[15.5px] font-semibold">
                        {b.title}
                      </h3>
                      <p className="text-[12px] text-[#8b919b]">
                        {b.bookedSeats}/{b.totalSeats} booked · ₹
                        {b.priceInr.toLocaleString("en-IN")} / person
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(b.slug)}
                        className="inline-flex h-9 items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3.5 text-[12px] font-medium hover:bg-[#0f141c] hover:text-white transition-colors"
                      >
                        {copiedSlug === b.slug ? "Copied!" : "Copy Link"}
                      </button>
                      <a
                        href={`/trips/${b.slug}`}
                        className="inline-flex h-9 items-center rounded-full bg-[#0f141c] px-3.5 text-[12px] font-medium text-white hover:bg-[#2f6bff]"
                      >
                        View ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
