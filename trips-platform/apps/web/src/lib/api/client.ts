export class ApiError extends Error {
    status: number;
    code?: string;
    details?: unknown;
  
    constructor(
      message: string,
      status: number,
      code?: string,
      details?: unknown
    ) {
      super(message);
      this.name = "ApiError";
      this.status = status;
      this.code = code;
      this.details = details;
    }
  }
  
  export type BackendRole = "TRAVELLER" | "CREATOR" | "ADMIN";
  
  export interface BackendPublicUser {
    id: string;
    email: string;
    name: string | null;
    role: BackendRole;
    emailVerified: boolean;
    createdAt: string;
  }
  
  export interface BackendSession {
    user: BackendPublicUser;
    accessToken: string;
    refreshToken: string;
    expiresInSec: number;
  }
  
  const ACCESS_TOKEN_KEY = "romingooo_access_token";
  const REFRESH_TOKEN_KEY = "romingooo_refresh_token";
  const USER_CACHE_KEY = "romingooo_user";
  
  export const sessionStore = {
    getAccessToken(): string | null {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(ACCESS_TOKEN_KEY);
    },
    getRefreshToken(): string | null {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(REFRESH_TOKEN_KEY);
    },
    getCachedUser(): BackendPublicUser | null {
      if (typeof window === "undefined") return null;
      const raw = window.localStorage.getItem(USER_CACHE_KEY);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as BackendPublicUser;
      } catch {
        return null;
      }
    },
    setSession(session: BackendSession) {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
      window.localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
      window.localStorage.setItem(USER_CACHE_KEY, JSON.stringify(session.user));
    },
    clear() {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
      window.localStorage.removeItem(USER_CACHE_KEY);
    },
  };
  
  export function getApiBaseUrl(): string {
    return (
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
      "http://localhost:4000"
    );
  }
  
  let refreshPromise: Promise<BackendSession | null> | null = null;
  
  async function rotateSession(): Promise<BackendSession | null> {
    const refreshToken = sessionStore.getRefreshToken();
    if (!refreshToken) return null;
  
    refreshPromise ??= (async () => {
      try {
        const res = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) {
          sessionStore.clear();
          return null;
        }
        const nextSession = (await res.json()) as BackendSession;
        sessionStore.setSession(nextSession);
        return nextSession;
      } catch {
        sessionStore.clear();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  
    return refreshPromise;
  }
  
  type RequestOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
    auth?: boolean;
    _retried?: boolean;
  };
  
  export async function apiRequest<T>(
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { body, auth = true, _retried = false, headers, ...rest } = options;
    const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  
    const reqHeaders = new Headers(headers);
    if (body !== undefined && !(body instanceof FormData)) {
      reqHeaders.set("Content-Type", "application/json");
    }
  
    if (auth) {
      const token = sessionStore.getAccessToken();
      if (token) {
        reqHeaders.set("Authorization", `Bearer ${token}`);
      }
    }
  
    const res = await fetch(url, {
      ...rest,
      headers: reqHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
          ? body
          : JSON.stringify(body),
    });
  
    // Automatically rotate expired access token once using POST /auth/refresh
    if (res.status === 401 && auth && !_retried) {
      const refreshed = await rotateSession();
      if (refreshed) {
        return apiRequest<T>(path, { ...options, _retried: true });
      }
    }
  
    if (res.status === 204) {
      return undefined as T;
    }
  
    const isJson = res.headers.get("content-type")?.includes("application/json");
    const payload = isJson
      ? await res.json().catch(() => null)
      : await res.text();
  
    if (!res.ok) {
      const errObj =
        payload && typeof payload === "object"
          ? (payload as Record<string, unknown>)
          : null;
      const message =
        (errObj?.message as string) ||
        (errObj?.error as string) ||
        `Request failed (${res.status})`;
      throw new ApiError(
        message,
        res.status,
        errObj?.code as string | undefined,
        payload
      );
    }
  
    return payload as T;
  }
  