"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserProfileSection,
  type UserProfile,
  type UserSavedItinerary,
} from "@/components/profile";
import { apiRequest } from "@/lib/api/client";
import { plannerApi } from "@/lib/api/planner";
import { toUiUserProfile, useAuthStore } from "@/store/useAuthStore";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  const [savedItineraries, setSavedItineraries] = useState<UserSavedItinerary[]>([]);

  useEffect(() => {
    if (hasHydrated && !user) {
      router.replace("/login");
    }
  }, [hasHydrated, user, router]);

  useEffect(() => {
    if (!hasHydrated || !user) return;

    plannerApi
      .getMySavedItineraries()
      .then((items) => setSavedItineraries(items))
      .catch(() => {
        setSavedItineraries([]);
      });
  }, [hasHydrated, user]);

  const uiUser = useMemo(() => {
    if (!user) return undefined;
    const base = toUiUserProfile(user);
    return {
      ...base,
      stats: {
        ...base.stats,
        savedItineraries: savedItineraries.length,
      },
    };
  }, [user, savedItineraries.length]);

  const handleUpdateProfile = async (updated: UserProfile) => {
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

    setUser(res);
  };

  const handleSignOut = async () => {
    await logout();
    router.push("/");
  };

  if (!hasHydrated || !uiUser) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-white dark:bg-[#0b0e14] text-[14px] text-[#8b919b]">
        Loading your profile...
      </main>
    );
  }

  const handleRemoveItinerary = async (id: string) => {
    await plannerApi.deleteSavedItinerary(id);
    setSavedItineraries((prev) => prev.filter((item) => item.id !== id));
  };


  return (
    <UserProfileSection
      initialUser={uiUser}
      savedItineraries={savedItineraries}
      bookedTrips={[]}
      onUpdateProfile={handleUpdateProfile}
      onSignOut={handleSignOut}
      onRemoveItinerary={handleRemoveItinerary}
    />
  );
}
