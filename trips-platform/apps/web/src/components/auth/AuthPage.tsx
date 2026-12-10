"use client";

import { useState } from "react";
import { DEFAULT_ASSET_BASE } from "../landing/data";
import { AuthFormCard } from "./AuthFormCard";
import { AuthVisualPanel } from "./AuthVisualPanel";
import type { AuthMode, AuthPageProps } from "./types";

export default function AuthPage({
  initialMode = "login",
  assetBase = DEFAULT_ASSET_BASE,
  homeHref = "/",
  onLogin,
  onRegister,
  onGoogleAuth,
  onGoogleCredential,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  return (
    <main className="min-h-[100svh] w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased selection:bg-[#2f6bff] selection:text-white">
      <div className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col lg:flex-row p-3 sm:p-5 gap-6">
        {/* Left Atmospheric Cover Panel (Desktop) */}
        <AuthVisualPanel assetBase={assetBase} homeHref={homeHref} />

        {/* Right Form Workspace */}
        <div className="flex flex-1 flex-col justify-between px-4 py-4 sm:px-8 lg:px-12 lg:py-6">
          {/* Top Navigation Strip */}
          <header className="flex items-center justify-between">
            <a
              href={homeHref}
              className="inline-flex lg:hidden items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]"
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

            <a
              href={homeHref}
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 py-2 text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4] transition-colors hover:bg-[#e7e8eb] dark:hover:bg-[#222836]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
              Back to home
            </a>
          </header>

          {/* Centered Form Card */}
          <div className="my-auto py-8">
            <AuthFormCard
              mode={mode}
              onModeChange={setMode}
              onLogin={onLogin}
              onRegister={onRegister}
              onGoogleAuth={onGoogleAuth}
              onGoogleCredential={onGoogleCredential}
            />
          </div>

          {/* Minimal Bottom Meta */}
          <footer className="flex items-center justify-between text-[12px] text-[#8b919b]">
            <span>© {new Date().getFullYear()} Romingooo</span>
            <span>Spiti · Meghalaya · Udaipur · Gokarna</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
