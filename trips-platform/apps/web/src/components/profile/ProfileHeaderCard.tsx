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
    <section className="relative overflow-hidden rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-7 sm:p-10 text-[#0f141c] dark:text-[#eef0f4]">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2f6bff]/10 dark:bg-[#2f6bff]/20 blur-3xl"
      />

      <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
        {/* Identity block */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="h-20 w-20 rounded-[24px] object-cover ring-1 ring-[#e7e8eb] dark:ring-[#222836]"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[24px] bg-gradient-to-br from-[#2f6bff] to-[#1b2236] text-[24px] font-semibold tracking-[-0.03em] text-white">
              {initials}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-[32px] items-center rounded-full bg-white dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
                {user.role === "creator" ? "Trip Creator" : "Explorer Pass"}
              </span>
              {user.verifiedCreator && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f6bff] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  Verified Host
                </span>
              )}
              <span className="text-[12px] text-[#8b919b]">
                Member since {user.joinedAt}
              </span>
            </div>

            <h1 className="mt-2.5 text-[30px] sm:text-[38px] font-medium leading-[1.08] tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
              {user.fullName}{" "}
              {user.handle && (
                <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#2f6bff] dark:text-[#b9c8ff]">
                  {user.handle}
                </span>
              )}
            </h1>

            <p className="mt-2 max-w-2xl text-[14px] leading-[1.5] text-[#8b919b]">
              {user.bio || "Ready for your next AI-planned or creator-led expedition."}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleEdit}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13.5px] font-medium text-white dark:text-[#0b0e14] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2f6bff] hover:text-white"
          >
            {isEditing ? "Cancel editing" : "Edit profile"}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-[48px] items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] px-5 text-[13.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] transition-colors hover:bg-red-500/10 hover:text-red-600 hover:ring-red-500/20"
            >
              Sign out
            </button>
          )}
        </div>
      </div>

      {/* Bottom Metrics Strip */}
      <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-[#e7e8eb] dark:border-[#222836] pt-6 sm:grid-cols-4">
        <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
          <div className="text-[26px] font-medium tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
            {user.stats.savedItineraries}
          </div>
          <div className="mt-0.5 text-[12px] text-[#8b919b]">Saved AI Plans</div>
        </div>

        <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
          <div className="text-[26px] font-medium tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
            {user.stats.bookedTrips}
          </div>
          <div className="mt-0.5 text-[12px] text-[#8b919b]">Booked Trips</div>
        </div>

        {user.role === "creator" ? (
          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
            <div className="text-[26px] font-medium tracking-[-0.04em] text-[#2f6bff] dark:text-[#b9c8ff]">
              {user.stats.hostedExpeditions ?? 0}
            </div>
            <div className="mt-0.5 text-[12px] text-[#8b919b]">
              Hosted Departures
            </div>
          </div>
        ) : (
          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
            <div className="text-[26px] font-medium tracking-[-0.04em] text-[#2f6bff] dark:text-[#b9c8ff]">
              0%
            </div>
            <div className="mt-0.5 text-[12px] text-[#8b919b]">Platform Fee</div>
          </div>
        )}

        <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] px-4 py-3.5">
          <div className="text-[26px] font-medium tracking-[-0.04em] text-[#0f141c] dark:text-[#eef0f4]">
            {user.stats.destinationsVisited}
          </div>
          <div className="mt-0.5 text-[12px] text-[#8b919b]">
            Places Explored
          </div>
        </div>
      </div>
    </section>
  );
}
