"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserProfileSection } from "@/components/profile";
import { CreatorProfileView } from "@/components/profile/CreatorProfileView";
import { AdminProfileView } from "@/components/profile/AdminProfileView";
import { useAuthStore } from "@/store/useAuthStore";
import { RipplePulseLoader } from "@/components/ui/ripple-pulse-loader";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (hasHydrated && !user) {
      router.replace("/login");
    }
  }, [hasHydrated, user, router]);

  const handleSignOut = async () => {
    await logout();
    router.push("/");
  };

  if (!hasHydrated || !user) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-white dark:bg-[#0b0e14] text-[14px] text-[#8b919b]">
        {/* Loading your profile... */}
        <RipplePulseLoader />
      </main>
    );
  }

  if (user.role === "ADMIN") {
    return <AdminProfileView user={user} onSignOut={handleSignOut} />;
  }

  if (user.role === "CREATOR") {
    return <CreatorProfileView user={user} onSignOut={handleSignOut} />;
  }

  return <UserProfileSection onSignOut={handleSignOut} />;
}
