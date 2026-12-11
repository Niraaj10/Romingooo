"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  MOCK_BOOKED_TRIPS,
  MOCK_SAVED_ITINERARIES,
  UserProfileSection,
  type UserProfile,
} from "@/components/profile";
import { apiRequest } from "@/lib/api/client";
import { toUiUserProfile, useAuthStore } from "@/store/useAuthStore";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (hasHydrated && !user) {
      router.replace("/login");
    }
  }, [hasHydrated, user, router]);

  const uiUser = useMemo(() => (user ? toUiUserProfile(user) : undefined), [user]);

  const handleUpdateProfile = async (updated: UserProfile) => {
    // Syncs display name with backend PATCH /users/me and updates Zustand store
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

  return (
    <UserProfileSection
      initialUser={uiUser}
      savedItineraries={MOCK_SAVED_ITINERARIES}
      bookedTrips={MOCK_BOOKED_TRIPS}
      onUpdateProfile={handleUpdateProfile}
      onSignOut={handleSignOut}
    />
  );
}
