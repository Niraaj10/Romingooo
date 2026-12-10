"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  LoginFormValues,
  RegisterFormValues,
} from "@/components/auth/types";
import type { UserProfile } from "@/components/profile/types";
import { authApi } from "@/lib/api/auth";
import {
  sessionStore,
  type BackendPublicUser,
  type BackendSession,
} from "@/lib/api/client";

export function toUiUserProfile(user: BackendPublicUser): UserProfile {
  const displayName =
    user.name?.trim() || user.email.split("@")[0] || "Explorer";
  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return {
    id: user.id,
    fullName: displayName,
    email: user.email,
    role: user.role === "CREATOR" ? "creator" : "traveler",
    joinedAt: joinedDate,
    verifiedCreator: user.role === "CREATOR",
    stats: {
      savedItineraries: 0,
      bookedTrips: 0,
      hostedExpeditions: 0,
      destinationsVisited: 0,
    },
  };
}

interface AuthState {
  user: BackendPublicUser | null;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setUser: (user: BackendPublicUser | null) => void;
  login: (values: LoginFormValues) => Promise<BackendSession>;
  register: (values: RegisterFormValues) => Promise<BackendSession>;
  loginWithGoogle: (idToken: string) => Promise<BackendSession>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hasHydrated: false,

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      setUser: (user) => {
        if (user && typeof window !== "undefined") {
          window.localStorage.setItem("romingooo_user", JSON.stringify(user));
        }
        set({ user });
      },

      login: async (values) => {
        const session = await authApi.login(values);
        set({ user: session.user });
        return session;
      },

      register: async (values) => {
        const session = await authApi.register(values);
        set({ user: session.user });
        return session;
      },

      loginWithGoogle: async (idToken) => {
        const session = await authApi.loginWithGoogle(idToken);
        set({ user: session.user });
        return session;
      },

      logout: async () => {
        await authApi.logout();
        set({ user: null });
      },
    }),
    {
      name: "romingooo-auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        // Fallback sync if sessionStore already holds a user from login
        if (state && !state.user) {
          const cached = sessionStore.getCachedUser();
          if (cached && sessionStore.getAccessToken()) {
            state.setUser(cached);
          }
        }
        state?.setHasHydrated(true);
      },
    }
  )
);
