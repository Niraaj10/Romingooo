"use client";

import { useMemo, useState } from "react";
import { INITIAL_HOSTED_BATCHES, INITIAL_TRAVELER_LEADS } from "./data";
import type {
  HostedBatch,
  NewExpeditionPayload,
  TravelerLead,
} from "./types";
import { PublishExpeditionModal } from "./PublishExpeditionModel";

export default function CreatorDashboardSection({
  creatorName = "Aarav Sharma",
  creatorHandle = "@mountainwithaarav",
  homeHref = "/",
  tripsHref = "/trips",
  profileHref = "/profile",
}: {
  creatorName?: string;
  creatorHandle?: string;
  homeHref?: string;
  tripsHref?: string;
  profileHref?: string;
}) {
  const [batches, setBatches] = useState<HostedBatch[]>(INITIAL_HOSTED_BATCHES);
  const [leads, setLeads] = useState<TravelerLead[]>(INITIAL_TRAVELER_LEADS);
  const [modalOpen, setModalOpen] = useState(false);

  const metrics = useMemo(() => {
    const totalBooked = batches.reduce((acc, b) => acc + b.bookedSeats, 0);
    const totalCapacity = batches.reduce((acc, b) => acc + b.totalSeats, 0);
    const projectedRevenue = batches.reduce(
      (acc, b) => acc + b.bookedSeats * b.priceInr,
      0
    );
    const openLeads = leads.filter((l) => l.status !== "Confirmed").length;
    return { totalBooked, totalCapacity, projectedRevenue, openLeads };
  }, [batches, leads]);

  const adjustBookedSeats = (id: string, delta: number) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const nextBooked = Math.min(
          b.totalSeats,
          Math.max(0, b.bookedSeats + delta)
        );
        const remaining = b.totalSeats - nextBooked;
        const nextStatus: HostedBatch["status"] =
          remaining === 0
            ? "Sold Out"
            : remaining <= 3
            ? "Filling Fast"
            : "Live";
        return { ...b, bookedSeats: nextBooked, status: nextStatus };
      })
    );
  };

  const handlePublish = (payload: NewExpeditionPayload) => {
    const newBatch: HostedBatch = {
      id: `batch_${Date.now()}`,
      slug: payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title: payload.title,
      region: payload.region,
      category: payload.category,
      departureDate: payload.departureDate,
      days: payload.days,
      priceInr: payload.priceInr,
      bookedSeats: 0,
      totalSeats: payload.totalSeats,
      status: "Live",
    };
    setBatches((prev) => [newBatch, ...prev]);
  };

  const toggleLeadStatus = (id: string) => {
    setLeads((prev) => 
      prev.map((l) => (l.id === id ? { ...l, status: l.status === "New" ? "Follow-up" : "Confirmed" } : l))
    //     if (l.id !== id) return l;
    //     const order: TravelerLead["status"][] = [
    //       "New",
    //       "Follow-up",
    //       "Confirmed",
    //     ];
    //     const next = order[(order.indexOf(l.status) + 1) % order.length];
    //     return { ...l, status: next };
    //   })
    );
  };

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
              </div>

              <h1 className="mt-3 text-[32px] sm:text-[42px] font-medium leading-[1.06] tracking-[-0.04em]">
                {creatorName}{" "}
                <span className="font-serif italic font-semibold text-[#b9c8ff]">
                  {creatorHandle}
                </span>
              </h1>
              <p className="mt-2 text-[14px] text-white/75">
                Manage live departure slots, track incoming WhatsApp leads, and
                publish new group expeditions.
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

          {/* 4-Card KPI Strip */}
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
                {metrics.openLeads}
              </div>
              <div className="mt-0.5 text-[12px] text-white/65">
                Active WhatsApp Leads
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

        {/* Two-Column Batches + WhatsApp Leads */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Departure Batches & Slot Controls */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 lg:col-span-7">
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

            <div className="mt-5 space-y-3.5">
              {batches.map((batch) => {
                const spotsLeft = batch.totalSeats - batch.bookedSeats;
                const pct = Math.round(
                  (batch.bookedSeats / batch.totalSeats) * 100
                );

                return (
                  <div
                    key={batch.id}
                    className="rounded-[22px] bg-white dark:bg-[#0b0e14] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                              batch.status === "Sold Out"
                                ? "bg-red-500/15 text-red-600"
                                : batch.status === "Filling Fast"
                                ? "bg-amber-500/15 text-amber-700"
                                : "bg-emerald-500/15 text-emerald-700"
                            }`}
                          >
                            {batch.status}
                          </span>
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

                      {/* Quick Seat Counter Adjuster */}
                      <div className="flex items-center gap-2 rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => adjustBookedSeats(batch.id, -1)}
                          aria-label="Decrease booked seats"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] text-[14px] font-semibold hover:bg-[#0f141c] hover:text-white transition-colors"
                        >
                          −
                        </button>
                        <span className="px-2 text-[12.5px] font-semibold">
                          {batch.bookedSeats}/{batch.totalSeats} booked
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustBookedSeats(batch.id, 1)}
                          aria-label="Increase booked seats"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] text-[14px] font-semibold hover:bg-[#0f141c] hover:text-white transition-colors"
                        >
                          +
                        </button>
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
          </section>

          {/* Right: Incoming WhatsApp Leads */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 lg:col-span-5">
            <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
              Direct Inquiries
            </span>
            <h2 className="mt-2.5 text-[24px] font-medium tracking-[-0.035em]">
              WhatsApp{" "}
              <span className="font-serif italic font-semibold">
                booking leads.
              </span>
            </h2>

            <div className="mt-5 space-y-3">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-[22px] bg-white dark:bg-[#0b0e14] p-4.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[15.5px] font-semibold tracking-[-0.02em]">
                        {lead.travelerName}
                      </div>
                      <div className="text-[12px] text-[#8b919b]">
                        {lead.phone} · {lead.requestedAt}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLeadStatus(lead.id)}
                      title="Click to cycle lead status"
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        lead.status === "Confirmed"
                          ? "bg-emerald-500/15 text-emerald-700"
                          : lead.status === "New"
                          ? "bg-[#2f6bff]/15 text-[#2f6bff]"
                          : "bg-amber-500/15 text-amber-700"
                      }`}
                    >
                      {lead.status}
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#f2f3f5] dark:border-[#171c26] pt-3 text-[12.5px]">
                    <span className="truncate text-[#8b919b] max-w-[65%]">
                      {lead.batchTitle} ({lead.seatsRequested}{" "}
                      {lead.seatsRequested === 1 ? "seat" : "seats"})
                    </span>
                    <a
                      href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#2f6bff] hover:underline"
                    >
                      Reply on WA →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <PublishExpeditionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPublish={handlePublish}
      />
    </main>
  );
}
