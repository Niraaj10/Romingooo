"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import {
  creatorsApi,
  type CreatorProfileRecord,
} from "@/lib/api/creators";
import { useAuthStore } from "@/store/useAuthStore";

export default function CreatorApplySection({
  homeHref = "/",
  dashboardHref = "/creator/dashboard",
}: {
  homeHref?: string;
  dashboardHref?: string;
}) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const setUser = useAuthStore((s) => s.setUser);

  const [fullName, setFullName] = useState("");
  const [handle, setHandle] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [regionFocus, setRegionFocus] = useState("Spiti & Himachal");
  const [pastTrips, setPastTrips] = useState("");

  const [existingProfile, setExistingProfile] =
    useState<CreatorProfileRecord | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.name) setFullName(user.name);

    creatorsApi
      .getMyProfile()
      .then((profile) => {
        if (profile) {
          setExistingProfile(profile);
          setHandle(`@${profile.handle}`);
          setWhatsapp(`+${profile.whatsappNumber}`);
          if (profile.bio) setPastTrips(profile.bio);
        }
      })
      .catch(() => {})
      .finally(() => setCheckingStatus(false));
  }, [hasHydrated, user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !handle.trim() || !whatsapp.trim() || submitting) {
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      if (user && fullName.trim() !== (user.name ?? "")) {
        const updatedUser = await apiRequest<{
          id: string;
          email: string;
          name: string | null;
          role: "TRAVELLER" | "CREATOR" | "ADMIN";
          emailVerified: boolean;
          createdAt: string;
        }>("/users/me", {
          method: "PATCH",
          body: { name: fullName.trim() },
        });
        setUser(updatedUser);
      }

      const bioCombined = [
        regionFocus.trim() ? `Region Focus: ${regionFocus.trim()}` : "",
        pastTrips.trim(),
      ]
        .filter(Boolean)
        .join(" · ")
        .slice(0, 500);

        const profile = await creatorsApi.apply({
          handle,
          whatsappNumber: whatsapp,
          bio: bioCombined || undefined,
        });
  
        if (user) {
          setUser({ ...user, role: "CREATOR" });
        }
  
        setExistingProfile(profile);
        setSubmitted(true);  
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your creator application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isPending =
    submitted || existingProfile?.status === "PENDING";
  const isApproved =
    user?.role === "CREATOR" || existingProfile?.status === "APPROVED";

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      {/* <header className="mx-auto flex max-w-[1100px] items-center justify-between px-4 py-6 sm:px-8">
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

        {isApproved && (
          <a
            href={dashboardHref}
            className="inline-flex h-[40px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12.5px] font-medium hover:bg-[#e7e8eb]"
          >
            Open Creator Studio →
          </a>
        )}
      </header> */}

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

        {checkingStatus ? (
          <div className="mt-8 rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-8 text-[14px] text-[#8b919b]">
            Checking your creator application status...
          </div>
        ) : isApproved ? (
          <div className="mt-8 rounded-[30px] bg-[#0e1422] p-8 sm:p-10 text-white">
            <span className="rounded-full bg-emerald-500 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#0b0e14]">
              Approved Creator
            </span>
            <h2 className="mt-4 text-[28px] font-medium tracking-[-0.035em]">
              You&apos;re verified,{" "}
              <span className="font-serif italic font-semibold text-[#b9c8ff]">
                @{existingProfile?.handle || fullName}.
              </span>
            </h2>
            <p className="mt-2 text-[14px] text-white/75">
              Your Creator Studio is active. Publish departures and manage live
              slots directly.
            </p>
            <div className="mt-6">
              <a
                href={dashboardHref}
                className="inline-flex h-[48px] items-center rounded-full bg-white px-6 text-[13.5px] font-semibold text-[#0f141c]"
              >
                Open Creator Studio →
              </a>
            </div>
          </div>
                ) : isPending ? (
                  <div className="mt-8 rounded-[30px] bg-[#0e1422] p-8 sm:p-10 text-white">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#2f6bff] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
                        Creator Access Unlocked
                      </span>
                      <span className="rounded-full bg-amber-500/20 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        Verification Pending
                      </span>
                    </div>
        
                    <h2 className="mt-4 text-[28px] font-medium tracking-[-0.035em]">
                      Welcome aboard,{" "}
                      <span className="font-serif italic font-semibold text-[#b9c8ff]">
                        {fullName || `@${existingProfile?.handle}`}.
                      </span>
                    </h2>
                    <p className="mt-2 text-[14px] text-white/75">
                      Your Creator Studio is ready right now. You can publish
                      expeditions and share your public booking links while our team
                      completes your profile verification.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <a
                        href={dashboardHref}
                        className="inline-flex h-[48px] items-center rounded-full bg-white px-6 text-[13.5px] font-semibold text-[#0f141c] transition-colors hover:bg-[#2f6bff] hover:text-white"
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
            {existingProfile?.status === "REJECTED" && (
              <div className="rounded-[16px] bg-amber-500/10 px-4 py-3 text-[13px] text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/20">
                Your previous application was declined
                {existingProfile.reviewNote
                  ? `: "${existingProfile.reviewNote}"`
                  : "."}{" "}
                Update your details below to re-apply.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-[16px] bg-red-500/10 px-4 py-3 text-[13px] font-medium text-red-600 dark:text-red-400 ring-1 ring-red-500/20"
              >
                {error}
              </div>
            )}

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
                  placeholder="mountainwithaarav"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="h-[50px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium">
                  Direct WhatsApp Number (with country code)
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
              disabled={submitting}
              className="flex h-[54px] w-full items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] text-[15px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white disabled:opacity-60"
            >
              {submitting
                ? "Submitting Application..."
                : "Submit Creator Application →"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
