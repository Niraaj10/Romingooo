"use client";

import { useEffect, useState } from "react";
import {
  MOCK_BOOKED_TRIPS,
  MOCK_SAVED_ITINERARIES,
  MOCK_USER_PROFILE,
} from "./data";
import { ProfileDetailsCard } from "./ProfileDetailsCard";
import { ProfileHeaderCard } from "./ProfileHeaderCard";
import { ProfileTripsSection } from "./ProfileTripsSection";
import type {
  UserBookedTrip,
  UserProfile,
  UserSavedItinerary,
} from "./types";

export default function UserProfileSection({
  initialUser = MOCK_USER_PROFILE,
  savedItineraries = MOCK_SAVED_ITINERARIES,
  bookedTrips = MOCK_BOOKED_TRIPS,
  homeHref = "/",
  plannerHref = "/planner",
  tripsHref = "/trips",
  onUpdateProfile,
  onSignOut,
  onRemoveItinerary,
}: {
  initialUser?: UserProfile;
  savedItineraries?: UserSavedItinerary[];
  bookedTrips?: UserBookedTrip[];
  homeHref?: string;
  plannerHref?: string;
  tripsHref?: string;
  onUpdateProfile?: (updated: UserProfile) => Promise<void> | void;
  onSignOut?: () => void;
  onRemoveItinerary?: (id: string) => Promise<void> | void;
}) {

  const [user, setUser] = useState<UserProfile>(initialUser);
  const [isEditing, setIsEditing] = useState(false);

  // Sync local state whenever Zustand finishes rehydrating or parent updates initialUser
  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  const handleSave = async (updated: UserProfile) => {
    await onUpdateProfile?.(updated);
    setUser(updated);
    setIsEditing(false);
  };

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-[1220px] items-center justify-between px-4 py-6 sm:px-8">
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
      </header>

      {/* Content Container */}
      <div className="mx-auto max-w-[1220px] space-y-6 px-4 pb-20 sm:px-8">
        <ProfileHeaderCard
          user={user}
          isEditing={isEditing}
          onToggleEdit={() => setIsEditing((v) => !v)}
          onSignOut={onSignOut}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ProfileDetailsCard
              user={user}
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
              onRemoveItinerary={onRemoveItinerary}
            />

          </div>
        </div>
      </div>
    </main>
  );
}
