"use client";

import { useEffect, useRef, useState } from "react";
import type { UserProfile } from "./types";

export function NavbarUserMenu({
  user,
  loginHref = "/login",
  profileHref = "/profile",
  plannerHref = "/planner",
  onSignOut,
}: {
  user?: UserProfile | null;
  loginHref?: string;
  profileHref?: string;
  plannerHref?: string;
  onSignOut?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (!user) {
    return (
      <a className="hj-login" href={loginHref}>
        <svg
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <circle cx="14" cy="14" r="12.5" />
          <path
            d="M9 14h10M15 10l4 4-4 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Log in
      </a>
    );
  }

  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-full bg-[#f2f3f5] dark:bg-[#171c26] py-1.5 pl-1.5 pr-3.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#0f141c]/8 transition-all hover:bg-[#e7e8eb]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f141c] text-[11px] font-semibold text-white">
          {initials}
        </span>
        <span>{user.fullName.split(" ")[0]}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-56 rounded-[24px] bg-white/95 dark:bg-[#141922]/95 p-2 text-[#0f141c] dark:text-[#eef0f4] shadow-[0_24px_50px_-18px_rgba(15,20,40,0.35)] ring-1 ring-[#0f141c]/8 backdrop-blur-xl">
          <div className="px-3.5 py-2.5 border-b border-[#e7e8eb] dark:border-[#222836]">
            <div className="truncate text-[13px] font-semibold">
              {user.fullName}
            </div>
            <div className="truncate text-[11.5px] text-[#8b919b]">
              {user.email}
            </div>
          </div>

          <div className="mt-1 space-y-0.5 text-[13.5px] font-medium">
            <a
              href={profileHref}
              className="flex items-center justify-between rounded-[14px] px-3.5 py-2.5 hover:bg-[#f2f3f5] dark:hover:bg-[#171c26]"
            >
              <span>My Profile</span>
              <span className="rounded-full bg-[#2f6bff]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#2f6bff]">
                {user.role}
              </span>
            </a>
            <a
              href={plannerHref}
              className="block rounded-[14px] px-3.5 py-2.5 hover:bg-[#f2f3f5] dark:hover:bg-[#171c26]"
            >
              AI Trip Planner
            </a>
            {user.role === "creator" && (
              <a
                href="/creator/dashboard"
                className="block rounded-[14px] px-3.5 py-2.5 hover:bg-[#f2f3f5] dark:hover:bg-[#171c26]"
              >
                Creator Studio
              </a>
            )}
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="w-full text-left rounded-[14px] px-3.5 py-2.5 text-red-600 hover:bg-red-500/10"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}