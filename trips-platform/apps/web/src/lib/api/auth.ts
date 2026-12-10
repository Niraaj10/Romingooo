import type {
    LoginFormValues,
    RegisterFormValues,
  } from "@/components/auth/types";
  import {
    apiRequest,
    sessionStore,
    type BackendSession,
  } from "./client";
  
  export const authApi = {
    async register(values: RegisterFormValues): Promise<BackendSession> {
      const session = await apiRequest<BackendSession>("/auth/register", {
        method: "POST",
        auth: false,
        body: {
          email: values.email.trim().toLowerCase(),
          password: values.password,
          name: values.fullName.trim(),
        },
      });
      sessionStore.setSession(session);
      return session;
    },
  
    async login(values: LoginFormValues): Promise<BackendSession> {
      const session = await apiRequest<BackendSession>("/auth/login", {
        method: "POST",
        auth: false,
        body: {
          email: values.email.trim().toLowerCase(),
          password: values.password,
        },
      });
      sessionStore.setSession(session);
      return session;
    },
  
    async loginWithGoogle(idToken: string): Promise<BackendSession> {
      const session = await apiRequest<BackendSession>("/auth/google", {
        method: "POST",
        auth: false,
        body: { idToken },
      });
      sessionStore.setSession(session);
      return session;
    },
  
    async logout(): Promise<void> {
      const refreshToken = sessionStore.getRefreshToken();
      try {
        if (refreshToken) {
          await apiRequest<void>("/auth/logout", {
            method: "POST",
            auth: false,
            body: { refreshToken },
          });
        }
      } finally {
        sessionStore.clear();
      }
    },
  
    async forgotPassword(email: string): Promise<void> {
      await apiRequest<void>("/auth/forgot-password", {
        method: "POST",
        auth: false,
        body: { email: email.trim().toLowerCase() },
      });
    },
  
    async resetPassword(token: string, password: string): Promise<void> {
      await apiRequest<void>("/auth/reset-password", {
        method: "POST",
        auth: false,
        body: { token, password },
      });
    },
  
    async verifyEmail(token: string): Promise<void> {
      await apiRequest<void>("/auth/verify-email", {
        method: "POST",
        auth: false,
        body: { token },
      });
    },
  
    async resendVerification(): Promise<void> {
      await apiRequest<void>("/auth/resend-verification", {
        method: "POST",
        auth: true,
      });
    },
  };
  