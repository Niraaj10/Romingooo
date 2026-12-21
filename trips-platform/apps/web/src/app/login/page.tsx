"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  AuthPage,
  type LoginFormValues,
  type RegisterFormValues,
} from "@/components/auth";
import { useAuthStore } from "@/store/useAuthStore";
import { useEffect } from "react";
import { RipplePulseLoader } from "@/components/ui/ripple-pulse-loader";


export default function LoginRoutePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);

  // Redirect already-authenticated users away from /login
  useEffect(() => {
    if (!hasHydrated || !user) return;
    router.replace(
      user.role === "CREATOR" ? "/creator/dashboard" : "/planner"
    );
  }, [hasHydrated, user, router]);

  // Prevent form flash while checking Zustand session or redirecting
  if (!hasHydrated || user) {
    return (
      <main className="flex min-h-[100svh] w-full items-center justify-center bg-white dark:bg-[#0b0e14] text-[14px] text-[#8b919b]">
        {/* Redirecting... */}
        <RipplePulseLoader />
      </main>
    );
  }

  const handleLogin = async (values: LoginFormValues) => {
    const session = await login(values);
    if (session.user.role === "CREATOR") {
      router.push("/creator/dashboard");
    } else {
      router.push("/planner");
    }
  };

  const handleRegister = async (values: RegisterFormValues) => {
    await register(values);
    // New users start with Role.TRAVELLER in Prisma; if they chose Creator on signup,
    // send them straight to /creator/apply to create their CreatorProfile record.
    if (values.role === "creator") {
      router.push("/creator/apply");
    } else {
      router.push("/planner");
    }
  };

  const handleGoogleAuth = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) {
      throw new Error("Google Sign-In is not configured yet.");
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        if (!credential) return;
        const session = await loginWithGoogle(credential);
        router.push(
          session.user.role === "CREATOR" ? "/creator/dashboard" : "/planner"
        );
      },
    });
    window.google.accounts.id.prompt();
  };

  return (
    <>
      {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
      )}
      
      <AuthPage
        initialMode="login"
        onLogin={handleLogin}
        onRegister={handleRegister}
        onGoogleCredential={async (idToken, mode) => {
          const session = await loginWithGoogle(idToken);
          if (mode === "register" && session.user.role === "TRAVELLER") {
            router.push("/planner");
            return;
          }
          router.push(session.user.role === "CREATOR" ? "/creator/dashboard" : "/planner");
        }}
        onGoogleAuth={() => {
          throw new Error("Google Sign-In is still loading. Check NEXT_PUBLIC_GOOGLE_CLIENT_ID.");
        }}
      />

    </>
  );
}
