"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  AccountRole,
  AuthMode,
  LoginFormValues,
  RegisterFormValues,
} from "./types";

export function AuthFormCard({
  mode,
  onModeChange,
  onLogin,
  onRegister,
  onGoogleAuth,
  googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  onGoogleCredential,
}: {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onLogin?: (values: LoginFormValues) => Promise<void> | void;
  onRegister?: (values: RegisterFormValues) => Promise<void> | void;
  onGoogleAuth?: (mode: AuthMode) => Promise<void> | void;
  googleClientId?: string;
  onGoogleCredential?: (idToken: string, mode: AuthMode) => Promise<void> | void;
}) {
  const [role, setRole] = useState<AccountRole>("traveler");
  const [fullName, setFullName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const googleBtnHostRef = useRef<HTMLDivElement | null>(null);

  const isRegister = mode === "register";

  // Mount Google's official button inside a transparent overlay so clicks always open the account chooser
  useEffect(() => {
    if (!googleClientId || !onGoogleCredential || !googleBtnHostRef.current) return;

    let cancelled = false;
    const renderGoogleOverlay = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnHostRef.current) return;

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          if (!credential) {
            setError("Google did not return a sign-in credential.");
            return;
          }
          try {
            setError(null);
            setGoogleLoading(true);
            await onGoogleCredential(credential, mode);
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Google sign-in failed. Please try again."
            );
          } finally {
            setGoogleLoading(false);
          }
        },
      });

      googleBtnHostRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnHostRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        width: googleBtnHostRef.current.offsetWidth || 440,
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleOverlay();
    } else {
      const timer = window.setInterval(() => {
        if (window.google?.accounts?.id) {
          window.clearInterval(timer);
          renderGoogleOverlay();
        }
      }, 200);
      return () => {
        cancelled = true;
        window.clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [googleClientId, onGoogleCredential, mode]);

  const handleFallbackGoogleClick = async () => {
    setError(null);
    try {
      setGoogleLoading(true);
      await onGoogleAuth?.(mode);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Google Sign-In could not be started."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }
    if (isRegister && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      if (isRegister) {
        await onRegister?.({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role,
          handle: role === "creator" ? handle.trim() : undefined,
        });
      } else {
        await onLogin?.({
          email: email.trim(),
          password,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[440px]">
      {/* Pill Tag & Editorial Heading */}
      <div className="mb-7">
        <span className="inline-flex h-[34px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
          {isRegister ? "Start Exploring" : "Welcome Back"}
        </span>

        <h1 className="mt-4 text-[34px] sm:text-[40px] font-medium leading-[1.06] tracking-[-0.045em] text-[#0f141c] dark:text-[#eef0f4]">
          {isRegister ? (
            <>
              Create your{" "}
              <span className="font-serif italic font-semibold tracking-[-0.025em] text-[#1b2236] dark:text-[#dfe5f3]">
                journey pass.
              </span>
            </>
          ) : (
            <>
              Sign in to{" "}
              <span className="font-serif italic font-semibold tracking-[-0.025em] text-[#1b2236] dark:text-[#dfe5f3]">
                Romingooo.
              </span>
            </>
          )}
        </h1>

        <p className="mt-2.5 text-[14px] leading-[1.45] text-[#8b919b]">
          {isRegister
            ? "Save AI-crafted itineraries, manage group trips, or host creator-led expeditions."
            : "Access your saved AI itineraries, group boards, and upcoming departure slots."}
        </p>
      </div>

      {/* Sliding Ink-Pill Mode Switcher */}
      <div
        className="relative mb-6 grid grid-cols-2 rounded-full bg-[#f2f3f5] dark:bg-[#171c26] p-1.5"
        role="tablist"
        aria-label="Authentication mode"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-full bg-[#0f141c] dark:bg-[#eef0f4] shadow-sm transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
            isRegister ? "translate-x-[calc(100%+6px)]" : "translate-x-1.5"
          }`}
        />
        <button
          type="button"
          role="tab"
          aria-selected={!isRegister}
          onClick={() => {
            setError(null);
            onModeChange("login");
          }}
          className={`relative z-10 py-2.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
            !isRegister
              ? "text-white dark:text-[#0b0e14]"
              : "text-[#0f141c]/70 dark:text-[#eef0f4]/70 hover:text-[#0f141c] dark:hover:text-white"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isRegister}
          onClick={() => {
            setError(null);
            onModeChange("register");
          }}
          className={`relative z-10 py-2.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
            isRegister
              ? "text-white dark:text-[#0b0e14]"
              : "text-[#0f141c]/70 dark:text-[#eef0f4]/70 hover:text-[#0f141c] dark:hover:text-white"
          }`}
        >
          Create account
        </button>
      </div>

      {/* Google OAuth Button (Custom UI + Native GSI Click Overlay) */}
      <div className="relative h-[52px] w-full overflow-hidden rounded-[18px]">
        <button
          type="button"
          disabled={googleLoading}
          onClick={handleFallbackGoogleClick}
          className="group flex h-full w-full items-center justify-center gap-3 rounded-[18px] bg-white dark:bg-[#141922] px-4 text-[14px] font-medium text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] transition-all duration-300 hover:bg-[#f2f3f5]/70 dark:hover:bg-[#1a2234] hover:ring-[#0f141c]/25 disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
            />
          </svg>
          <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
        </button>

        {/* Invisible official Google button on top to bypass One Tap cooldowns */}
        {googleClientId && onGoogleCredential && (
          <div
            ref={googleBtnHostRef}
            aria-hidden="true"
            className="absolute inset-0 z-10 flex items-center justify-center opacity-[0.001] cursor-pointer [&>div]:w-full [&_iframe]:!w-full [&_iframe]:!h-[52px]"
          />
        )}
      </div>

      {/* Subtle Hairline Divider */}
      <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.06em] text-[#8b919b]">
        <span className="h-px flex-1 bg-[#e7e8eb] dark:bg-[#222836]" />
        <span>or with email</span>
        <span className="h-px flex-1 bg-[#e7e8eb] dark:bg-[#222836]" />
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-[16px] bg-red-500/10 px-4 py-3 text-[13px] font-medium text-red-600 dark:text-red-400 ring-1 ring-red-500/20"
        >
          {error}
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {isRegister && (
          <>
            {/* Traveler vs. Trip Creator Role Selector (matches Bento toggle theme) */}
            <div>
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
                I am joining as a
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole("traveler")}
                  className={`flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all duration-300 ${
                    role === "traveler"
                      ? "bg-[#0e1422] text-white shadow-sm ring-1 ring-[#0e1422] dark:bg-[#1a2234] dark:ring-[#2f6bff]"
                      : "bg-[#f3f4f6] text-[#0f141c] hover:bg-[#e7e8eb]/70 dark:bg-[#141922] dark:text-[#eef0f4]"
                  }`}
                >
                  <span className="text-[13.5px] font-semibold tracking-[-0.02em]">
                    Traveler
                  </span>
                  <span
                    className={`mt-0.5 text-[11.5px] ${
                      role === "traveler" ? "text-white/70" : "text-[#8b919b]"
                    }`}
                  >
                    AI planner &amp; trips
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("creator")}
                  className={`flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all duration-300 ${
                    role === "creator"
                      ? "bg-[#0e1422] text-white shadow-sm ring-1 ring-[#0e1422] dark:bg-[#1a2234] dark:ring-[#2f6bff]"
                      : "bg-[#f3f4f6] text-[#0f141c] hover:bg-[#e7e8eb]/70 dark:bg-[#141922] dark:text-[#eef0f4]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[13.5px] font-semibold tracking-[-0.02em]">
                      Trip Creator
                    </span>
                    <span className="rounded-full bg-[#2f6bff] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                      Host
                    </span>
                  </div>
                  <span
                    className={`mt-0.5 text-[11.5px] ${
                      role === "creator" ? "text-white/70" : "text-[#8b919b]"
                    }`}
                  >
                    Publish expeditions
                  </span>
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]"
              >
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-[50px] w-full rounded-[16px] bg-[#f3f4f6] dark:bg-[#141922] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-transparent transition-all focus:bg-white dark:focus:bg-[#0b0e14] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            {/* Optional Creator Handle when Creator role is active */}
            {role === "creator" && (
              <div>
                <label
                  htmlFor="auth-handle"
                  className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]"
                >
                  Instagram or YouTube handle
                </label>
                <input
                  id="auth-handle"
                  type="text"
                  placeholder="@mountainwithaarav"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="h-[50px] w-full rounded-[16px] bg-[#f3f4f6] dark:bg-[#141922] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-transparent transition-all focus:bg-white dark:focus:bg-[#0b0e14] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>
            )}
          </>
        )}

        {/* Email */}
        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]"
          >
            Email address
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="you@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-[50px] w-full rounded-[16px] bg-[#f3f4f6] dark:bg-[#141922] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-transparent transition-all focus:bg-white dark:focus:bg-[#0b0e14] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
          />
        </div>

        {/* Password */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="auth-password"
              className="block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]"
            >
              Password
            </label>
            {!isRegister && (
              <a
                href="/forgot-password"
                className="text-[12px] font-medium text-[#8b919b] transition-colors hover:text-[#2f6bff]"
              >
                Forgot password?
              </a>
            )}
          </div>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-[50px] w-full rounded-[16px] bg-[#f3f4f6] dark:bg-[#141922] pl-4 pr-16 text-[14px] text-[#0f141c] dark:text-[#eef0f4] placeholder:text-[#8b919b] ring-1 ring-transparent transition-all focus:bg-white dark:focus:bg-[#0b0e14] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8b919b] transition-colors hover:text-[#0f141c] dark:hover:text-white"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Primary CTA Button (matches landing pill CTA with sliding arrow dot) */}
        <button
          type="submit"
          disabled={loading}
          className="group relative mt-2 flex h-[58px] w-full items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] text-[15.5px] font-medium text-white dark:text-[#0b0e14] shadow-[0_18px_40px_-18px_rgba(15,20,40,0.55)] transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:bg-[#2f6bff] hover:text-white disabled:opacity-60 disabled:pointer-events-none"
        >
          <span>
            {loading
              ? isRegister
                ? "Creating account..."
                : "Signing in..."
              : isRegister
              ? role === "creator"
                ? "Continue as Creator"
                : "Create Free Account"
              : "Sign In"}
          </span>
          <span
            aria-hidden="true"
            className="absolute right-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-x-0.5 group-hover:bg-white group-hover:text-[#0f141c]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </button>
      </form>

      {/* Terms footer */}
      <p className="mt-6 text-center text-[12px] leading-[1.5] text-[#8b919b]">
        By continuing, you agree to Romingooo&apos;s{" "}
        <a
          href="/terms"
          className="underline decoration-[#e7e8eb] underline-offset-4 hover:text-[#0f141c] dark:hover:text-white"
        >
          Terms of Service
        </a>{" "}
        and{" "}
        <a
          href="/privacy"
          className="underline decoration-[#e7e8eb] underline-offset-4 hover:text-[#0f141c] dark:hover:text-white"
        >
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}