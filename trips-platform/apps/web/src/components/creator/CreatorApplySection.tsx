"use client";

import { useState, type FormEvent } from "react";

export default function CreatorApplySection({
  homeHref = "/",
  dashboardHref = "/creator/dashboard",
}: {
  homeHref?: string;
  dashboardHref?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [handle, setHandle] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [regionFocus, setRegionFocus] = useState("Spiti & Himachal");
  const [pastTrips, setPastTrips] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !handle.trim()) return;
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <header className="mx-auto flex max-w-[1100px] items-center justify-between px-4 py-6 sm:px-8">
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

        <a
          href={dashboardHref}
          className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium hover:bg-[#e7e8eb]"
        >
          Creator Studio Demo
        </a>
      </header>

      <div className="mx-auto max-w-[760px] px-4 pt-4 pb-24 sm:px-8">
        <span className="inline-flex h-[34px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em]">
          Host on Romingooo · 0% Commission
        </span>

        <h1 className="mt-4 text-[36px] sm:text-[48px] font-medium leading-[1.05] tracking-[-0.045em]">
          Turn your community into{" "}
          <span className="font-serif italic font-semibold text-[#1b2236] dark:text-[#dfe5f3]">
            real-world expeditions.
          </span>
        </h1>

        <p className="mt-3 text-[15px] leading-[1.55] text-[#8b919b]">
          Publish verified group departures, track live seat availability, and
          receive direct WhatsApp bookings from travelers—keeping 100% of your
          trip earnings.
        </p>

        {submitted ? (
          <div className="mt-8 rounded-[30px] bg-[#0e1422] p-8 sm:p-10 text-white">
            <span className="rounded-full bg-[#2f6bff] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
              Application Received
            </span>
            <h2 className="mt-4 text-[28px] font-medium tracking-[-0.035em]">
              Welcome aboard,{" "}
              <span className="font-serif italic font-semibold text-[#b9c8ff]">
                {fullName}.
              </span>
            </h2>
            <p className="mt-2 text-[14px] text-white/75">
              Our curation team reviews creator profiles within 24 hours. You can
              explore your Creator Studio workspace right away.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={dashboardHref}
                className="inline-flex h-[48px] items-center rounded-full bg-white px-6 text-[13.5px] font-semibold text-[#0f141c]"
              >
                Open Creator Studio →
              </a>
              <a
                href={homeHref}
                className="inline-flex h-[48px] items-center rounded-full bg-white/12 px-6 text-[13.5px] font-medium text-white"
              >
                Back to Home
              </a>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-7 sm:p-9"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Aarav Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-[50px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium">
                  Instagram or YouTube Handle
                </label>
                <input
                  type="text"
                  required
                  placeholder="@mountainwithaarav"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="h-[50px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium">
                  Direct WhatsApp Number (for bookings)
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="h-[50px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium">
                  Primary Expedition Region
                </label>
                <input
                  type="text"
                  value={regionFocus}
                  onChange={(e) => setRegionFocus(e.target.value)}
                  className="h-[50px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium">
                Tell us about the trips you&apos;ve led or want to host
              </label>
              <textarea
                rows={3}
                placeholder="Share past group batches, local homestay partnerships, or your upcoming route idea..."
                value={pastTrips}
                onChange={(e) => setPastTrips(e.target.value)}
                className="w-full rounded-[16px] bg-white dark:bg-[#0b0e14] p-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <button
              type="submit"
              className="flex h-[54px] w-full items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] text-[15px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
            >
              Submit Creator Application →
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
