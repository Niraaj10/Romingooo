"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  creatorsApi,
  type CreatorProfileRecord,
} from "@/lib/api/creators";
import { useAuthStore } from "@/store/useAuthStore";
import type { HostedBatch, NewExpeditionPayload } from "./types";
import { PublishExpeditionModal } from "./PublishExpeditionModel";

export default function CreatorDashboardSection({
  homeHref = "/",
  tripsHref = "/trips",
  profileHref = "/profile",
}: {
  homeHref?: string;
  tripsHref?: string;
  profileHref?: string;
}) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  const [profile, setProfile] = useState<CreatorProfileRecord | null>(null);
  const [batches, setBatches] = useState<HostedBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const handleCopyTripLink = (slug: string) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/trips/${slug}`;
    navigator.clipboard?.writeText(url);
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 2000);
  };

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    setLoading(true);

    creatorsApi
      .getMyProfile()
      .then(async (creatorProfile) => {
        if (cancelled) return;
        if (!creatorProfile && user.role !== "CREATOR") {
          router.replace("/creator/apply");
          return;
        }
        setProfile(creatorProfile);
        const trips = await creatorsApi.listMyTrips();
        if (!cancelled) setBatches(trips);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load Creator Studio data."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, user, router]);

  const metrics = useMemo(() => {
    const totalBooked = batches.reduce((acc, b) => acc + b.bookedSeats, 0);
    const totalCapacity = batches.reduce((acc, b) => acc + b.totalSeats, 0);
    const projectedRevenue = batches.reduce(
      (acc, b) => acc + b.bookedSeats * b.priceInr,
      0
    );
    return { totalBooked, totalCapacity, projectedRevenue };
  }, [batches]);

  const adjustBookedSeats = async (batch: HostedBatch, delta: number) => {
    if (updatingId) return;
    const nextBooked = Math.min(
      batch.totalSeats,
      Math.max(0, batch.bookedSeats + delta)
    );
    if (nextBooked === batch.bookedSeats) return;

    const nextSlotsLeft = batch.totalSeats - nextBooked;
    setUpdatingId(batch.id);
    setError(null);

    try {
      const updated = await creatorsApi.updateSlots(batch.id, nextSlotsLeft);
      setBatches((prev) =>
        prev.map((item) => (item.id === batch.id ? updated : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update batch slots."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePublish = async (payload: NewExpeditionPayload) => {
    setError(null);
    try {
      const created = await creatorsApi.createTrip(payload);
      setBatches((prev) => [created, ...prev]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to publish expedition."
      );
    }
  };

  const displayName = user?.name || "Creator";
  const displayHandle = profile?.handle
    ? `@${profile.handle}`
    : user?.email?.split("@")[0]
      ? `@${user.email.split("@")[0]}`
      : "@creator";

  if (!hasHydrated || loading) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-white dark:bg-[#0b0e14] text-[14px] text-[#8b919b]">
        Loading Creator Studio...
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-[1340px] items-center justify-between px-4 py-6 sm:px-8">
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
          <a
            href={tripsHref}
            className="hidden sm:inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium hover:bg-[#e7e8eb]"
          >
            Public Marketplace
          </a>
          <a
            href={profileHref}
            className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium hover:bg-[#e7e8eb]"
          >
            Profile
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-[1340px] space-y-6 px-4 pb-24 sm:px-8">
        {error && (
          <div
            role="alert"
            className="rounded-[18px] bg-red-500/10 px-5 py-3.5 text-[13px] font-medium text-red-600 dark:text-red-400 ring-1 ring-red-500/20"
          >
            {error}
          </div>
        )}

        {/* Navy Creator Banner */}
        <section className="relative overflow-hidden rounded-[30px] bg-[#0e1422] p-7 sm:p-10 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2f6bff]/25 blur-3xl"
          />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/12 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ring-1 ring-white/20">
                  Creator Studio
                </span>
                <span className="rounded-full bg-[#2f6bff] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em]">
                  0% Commission
                </span>
                {profile?.status === "PENDING" && (
                  <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-amber-300 ring-1 ring-amber-400/30">
                    Verification Pending
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-[32px] sm:text-[42px] font-medium leading-[1.06] tracking-[-0.04em]">
                {displayName}{" "}
                <span className="font-serif italic font-semibold text-[#b9c8ff]">
                  {displayHandle}
                </span>
              </h1>
              <p className="mt-2 text-[14px] text-white/75">
                Manage live departure slots, track direct WhatsApp inquiries,
                and publish new group expeditions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-[14px] font-semibold text-[#0f141c] transition-transform duration-300 hover:-translate-y-0.5 hover:bg-[#2f6bff] hover:text-white"
            >
              + Publish New Expedition
            </button>
          </div>

          {/* KPI Strip */}
          <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em]">
                {metrics.totalBooked}/{metrics.totalCapacity}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Seats Filled Across Batches
              </div>
            </div>

            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em] text-[#b9c8ff]">
                ₹{metrics.projectedRevenue.toLocaleString("en-IN")}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Direct Host Volume
              </div>
            </div>

            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em]">
                {batches.length}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Hosted Departures
              </div>
            </div>

            <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
              <div className="text-[26px] font-medium tracking-[-0.04em] text-emerald-400">
                ₹0
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Platform Cut Taken
              </div>
            </div>
          </div>
        </section>

        {/* Departure Batches & Slot Controls */}
        <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
                Active Departures
              </span>
              <h2 className="mt-2.5 text-[24px] font-medium tracking-[-0.035em]">
                Batch{" "}
                <span className="font-serif italic font-semibold">
                  slot tracker.
                </span>
              </h2>
            </div>
          </div>

          {batches.length === 0 ? (
            <div className="mt-5 rounded-[22px] bg-white dark:bg-[#0b0e14] p-8 text-center">
              <p className="text-[15px] font-medium">
                No expeditions published yet
              </p>
              <p className="mt-1 text-[13px] text-[#8b919b]">
                Create your first group departure to start receiving direct
                WhatsApp inquiries.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-5 inline-flex h-[44px] items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13px] font-medium text-white dark:text-[#0b0e14] hover:bg-[#2f6bff] hover:text-white transition-colors"
              >
                + Publish First Expedition
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {batches.map((batch) => {
                const spotsLeft = batch.totalSeats - batch.bookedSeats;
                const pct =
                  batch.totalSeats > 0
                    ? Math.round((batch.bookedSeats / batch.totalSeats) * 100)
                    : 0;
                const isBusy = updatingId === batch.id;

                return (
                  <div
                    key={batch.id}
                    className="rounded-[22px] bg-white dark:bg-[#0b0e14] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Backend Publication Status Pill */}
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${batch.tripStatus === "PUBLISHED"
                                  ? "bg-[#2f6bff]/12 text-[#2f6bff]"
                                  : batch.tripStatus === "SOLD_OUT"
                                    ? "bg-red-500/15 text-red-600"
                                    : batch.tripStatus === "CLOSED"
                                      ? "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400"
                                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                }`}
                            >
                              {batch.tripStatus.replace("_", " ")}
                            </span>

                            {/* Seat Availability Pill */}
                            {batch.tripStatus === "PUBLISHED" ||
                              batch.tripStatus === "SOLD_OUT" ? (
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${batch.status === "Sold Out"
                                    ? "bg-red-500/15 text-red-600"
                                    : batch.status === "Filling Fast"
                                      ? "bg-amber-500/15 text-amber-700"
                                      : "bg-emerald-500/15 text-emerald-700"
                                  }`}
                              >
                                {batch.status}
                              </span>
                            ) : null}

                            <span className="text-[12px] text-[#8b919b]">
                              {batch.region} · {batch.days} Days
                            </span>
                          </div>

                          <span className="text-[12px] text-[#8b919b]">
                            {batch.region} · {batch.days} Days
                          </span>
                        </div>

                        <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em]">
                          {batch.title}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] text-[#8b919b]">
                          Departs {batch.departureDate} · ₹
                          {batch.priceInr.toLocaleString("en-IN")} / person
                        </p>
                      </div>

                      {/* Public Link + Quick Seat Counter Adjuster */}
                      <div className="flex flex-wrap items-center gap-2">
                      <button
                          type="button"
                          disabled={
                            batch.tripStatus !== "PUBLISHED" &&
                            batch.tripStatus !== "SOLD_OUT"
                          }
                          onClick={() => handleCopyTripLink(batch.slug)}
                          className="inline-flex h-9 items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3.5 text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4] hover:bg-[#0f141c] hover:text-white transition-colors disabled:opacity-45 disabled:pointer-events-none"
                        >
                          {batch.tripStatus !== "PUBLISHED" &&
                          batch.tripStatus !== "SOLD_OUT"
                            ? "Draft (Not Public)"
                            : copiedSlug === batch.slug
                            ? "Link Copied!"
                            : "Copy Public Link ↗"}
                        </button>


                        <div className="flex items-center gap-2 rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3 py-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => adjustBookedSeats(batch, -1)}
                            aria-label="Decrease booked seats"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] text-[14px] font-semibold hover:bg-[#0f141c] hover:text-white transition-colors disabled:opacity-50"
                          >
                            −
                          </button>
                          <span className="px-2 text-[12.5px] font-semibold">
                            {batch.bookedSeats}/{batch.totalSeats} booked
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => adjustBookedSeats(batch, 1)}
                            aria-label="Increase booked seats"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] text-[14px] font-semibold hover:bg-[#0f141c] hover:text-white transition-colors disabled:opacity-50"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-[11.5px] text-[#8b919b] mb-1.5">
                        <span>{pct}% filled</span>
                        <span>{spotsLeft} spots remaining</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#f2f3f5] dark:bg-[#171c26]">
                        <div
                          className="h-full rounded-full bg-[#2f6bff] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <PublishExpeditionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPublish={handlePublish}
      />
    </main>
  );
}
