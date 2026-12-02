"use client";

import { useRouter } from "next/navigation";
import { UserProfileSection, type UserProfile } from "@/components/profile";

export default function ProfilePage() {
  const router = useRouter();

  const handleUpdateProfile = async (updated: UserProfile) => {
    // Wire to your backend PATCH /users/me endpoint
    console.log("Updated user profile:", updated);
  };

  const handleSignOut = () => {
    // Clear auth token / session cookie and return to landing page
    router.push("/");
  };

  return (
    <UserProfileSection
      onUpdateProfile={handleUpdateProfile}
      onSignOut={handleSignOut}
    />
  );
}