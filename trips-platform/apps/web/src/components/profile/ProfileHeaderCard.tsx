"use client";

import type { UserProfile } from "./types";

export function ProfileHeaderCard({
  user,
  isEditing,
  onToggleEdit,
  onSignOut,
}: {
  user: UserProfile;
  isEditing: boolean;
  onToggleEdit: () => void;
  onSignOut?: () => void;
}) {
  const initials = user.fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="relative overflow-hidden rounded-[30px] bg-[#0e1422] p-7 sm:p-10 text-white shadow-[0_30px_60px_-28px_rgba(15,20,40,0.45)]">
      {/* Subtle ambient glow matching landing hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2f6bff]/25 blur-3xl"
      />

      <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
        {/* Identity block */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="h-20 w-20 rounded-[24px] object-cover ring-2 ring-white/20"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[24px] bg-gradient-to-br from-[#2f6bff] to-[#1b2236] text-[24px] font-semibold tracking-[-0.03em] text-white ring-1 ring-white/20">
              {initials}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-white/12 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white ring-1 ring-white/20">
                {user.role === "creator" ? "Trip Creator" : "Explorer Pass"}
              </span>
              {user.verifiedCreator && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f6bff] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  Verified Host
                </span>
              )}
              <span className="text-[12px] text-white/55">
                Member since {user.joinedAt}
              </span>
            </div>

            <h1 className="mt-2.5 text-[30px] sm:text-[38px] font-medium leading-[1.08] tracking-[-0.04em] text-white">
              {user.fullName}{" "}
              {user.handle && (
                <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#b9c8ff]">
                  {user.handle}
                </span>
              )}
            </h1>

            <p className="mt-2 max-w-2xl text-[14px] leading-[1.5] text-white/75">
              {user.bio || "Ready for your next AI-planned or creator-led expedition."}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleEdit}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-white px-6 text-[13.5px] font-medium text-[#0f141c] transition-transform duration-300 hover:-translate-y-0.5"
          >
            {isEditing ? "Cancel editing" : "Edit profile"}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-[48px] items-center justify-center rounded-full bg-[#272e3b] px-5 text-[13.5px] font-medium text-white/90 transition-colors hover:bg-red-500/20 hover:text-red-300"
            >
              Sign out
            </button>
          )}
        </div>
      </div>

      {/* Bottom Metrics Strip */}
      <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
        <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
          <div className="text-[26px] font-medium tracking-[-0.04em] text-white">
            {user.stats.savedItineraries}
          </div>
          <div className="mt-0.5 text-[12px] text-white/65">Saved AI Plans</div>
        </div>

        <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
          <div className="text-[26px] font-medium tracking-[-0.04em] text-white">
            {user.stats.bookedTrips}
          </div>
          <div className="mt-0.5 text-[12px] text-white/65">Booked Trips</div>
        </div>

        {user.role === "creator" ? (
          <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
            <div className="text-[26px] font-medium tracking-[-0.04em] text-[#b9c8ff]">
              {user.stats.hostedExpeditions ?? 0}
            </div>
            <div className="mt-0.5 text-[12px] text-white/65">
              Hosted Departures
            </div>
          </div>
        ) : (
          <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
            <div className="text-[26px] font-medium tracking-[-0.04em] text-[#b9c8ff]">
              0%
            </div>
            <div className="mt-0.5 text-[12px] text-white/65">Platform Fee</div>
          </div>
        )}

        <div className="rounded-[20px] bg-white/[0.06] px-4 py-3.5">
          <div className="text-[26px] font-medium tracking-[-0.04em] text-white">
            {user.stats.destinationsVisited}
          </div>
          <div className="mt-0.5 text-[12px] text-white/65">
            Places Explored
          </div>
        </div>
      </div>
    </section>
  );
}