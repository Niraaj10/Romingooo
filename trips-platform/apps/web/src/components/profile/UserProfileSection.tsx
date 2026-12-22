"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { plannerApi } from "@/lib/api/planner";
import { toUiUserProfile, useAuthStore } from "@/store/useAuthStore";
import { ProfileDetailsCard } from "./ProfileDetailsCard";
import { ProfileHeaderCard } from "./ProfileHeaderCard";
import { ProfileTripsSection } from "./ProfileTripsSection";
import type {
  UserBookedTrip,
  UserProfile,
  UserSavedItinerary,
} from "./types";
import { RipplePulseLoader } from "../ui/ripple-pulse-loader";

export default function UserProfileSection({
  bookedTrips = [],
  homeHref = "/",
  plannerHref = "/planner",
  tripsHref = "/trips",
  onSignOut,
}: {
  bookedTrips?: UserBookedTrip[];
  homeHref?: string;
  plannerHref?: string;
  tripsHref?: string;
  onSignOut?: () => void;
}) {
  const authUser = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const setAuthUser = useAuthStore((s) => s.setUser);

  const [savedItineraries, setSavedItineraries] = useState<UserSavedItinerary[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!hasHydrated || !authUser) return;

    plannerApi
      .getMySavedItineraries()
      .then((items) => setSavedItineraries(items))
      .catch(() => {
        setSavedItineraries([]);
      });
  }, [hasHydrated, authUser]);

  const uiUser = useMemo<UserProfile | undefined>(() => {
    if (!authUser) return undefined;
    const base = toUiUserProfile(authUser);
    return {
      ...base,
      stats: {
        ...base.stats,
        savedItineraries: savedItineraries.length,
      },
    };
  }, [authUser, savedItineraries.length]);

  const handleSave = async (updated: UserProfile) => {
    const res = await apiRequest<{
      id: string;
      email: string;
      name: string | null;
      role: "TRAVELLER" | "CREATOR" | "ADMIN";
      emailVerified: boolean;
      createdAt: string;
    }>("/users/me", {
      method: "PATCH",
      body: { name: updated.fullName },
    });

    setAuthUser(res);
    setIsEditing(false);
  };

  const handleRemoveItinerary = async (id: string) => {
    await plannerApi.deleteSavedItinerary(id);
    setSavedItineraries((prev) => prev.filter((item) => item.id !== id));
  };

  if (!hasHydrated || !uiUser) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-white dark:bg-[#0b0e14] text-[14px] text-[#8b919b]">
        {/* Loading your profile... */}
        <RipplePulseLoader />
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      {/* <header className="mx-auto flex max-w-[1220px] items-center justify-between px-4 py-6 sm:px-8">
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
            className="inline-flex h-[40px] items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-4 text-[12.5px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white"
          >
            + New AI Trip
          </a>
          <a
            href={homeHref}
            className="inline-flex h-[40px] items-center rounded-full bg-[#cecece] dark:bg-[#171c26] px-4 text-[12.5px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#e7e8eb]"
          >
            Home
          </a>
        </div>
      </header> */}

      {/* Content Container */}
      <div className="mx-auto max-w-[1220px] space-y-6 px-4 pb-20 sm:px-8">
        <ProfileHeaderCard
          user={uiUser}
          isEditing={isEditing}
          onToggleEdit={() => setIsEditing((v) => !v)}
          onSignOut={onSignOut}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ProfileDetailsCard
              user={uiUser}
              isEditing={isEditing}
              onSave={handleSave}
            />
          </div>

          <div className="lg:col-span-7">
            <ProfileTripsSection
              savedItineraries={savedItineraries}
              bookedTrips={bookedTrips}
              plannerHref={plannerHref}
              tripsHref={tripsHref}
              onRemoveItinerary={handleRemoveItinerary}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
