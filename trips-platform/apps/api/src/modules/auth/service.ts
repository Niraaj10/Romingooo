import { OAuth2Client } from "google-auth-library";
import { prisma, type User } from "@trips/db";
import type { GoogleAuthInput, LoginInput, RegisterInput, ResetPasswordInput } from "@trips/shared";
import { env } from "../../config/env";
import { logger } from "../../lib/logger";
import { hashPassword, verifyPassword } from "../../lib/password";
import { sendEmail } from "../../lib/queue";
import { hashToken, randomToken, signAccessToken } from "../../lib/tokens";
import { AppError } from "../../middleware/errors";

const VERIFY_TTL_MS = 48 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

export type PublicUser = Pick<User, "id" | "email" | "name" | "role" | "emailVerified" | "createdAt">;

export interface Session {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
  expiresInSec: number;
}

// Constant-time mitigation hash for non-existent user login attempts
let dummyHashPromise: Promise<string> | undefined;

// Lazy-initialized Google OAuth2 client
let googleClient: OAuth2Client | undefined;
function getGoogleClient(): OAuth2Client {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError(501, "Google Sign-In is not configured on this server", "oauth_not_configured");
  }
  googleClient ??= new OAuth2Client(env.GOOGLE_CLIENT_ID);
  return googleClient;
}


export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

/**
 * Uniform error boundary for service methods:
 * - Re-throws expected domain errors (AppError) untouched.
 * - Maps Prisma unique constraint violations (P2002) cleanly.
 * - Logs unexpected infrastructure errors without leaking internals to the client.
 */
function handleServiceError(error: unknown, context: string): never {
  if (error instanceof AppError) {
    throw error;
  }
  if (typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002") {
    throw new AppError(409, "A record with this value already exists", "conflict");
  }
  logger.error({ err: error, context }, "authService unexpected failure");
  throw new AppError(500, "Authentication service error", "internal_error");
}

async function issueSession(user: User): Promise<Session> {
  const accessToken = await signAccessToken(user.id, user.role);
  const refreshToken = randomToken(48);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000),
    },
  });

  return {
    user: toPublicUser(user),
    accessToken,
    refreshToken,
    expiresInSec: env.ACCESS_TOKEN_TTL_MIN * 60,
  };
}

async function sendVerification(user: Pick<User, "id" | "email" | "name">): Promise<void> {
  const token = randomToken();
  await prisma.emailToken.create({
    data: {
      userId: user.id,
      type: "VERIFY_EMAIL",
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + VERIFY_TTL_MS),
    },
  });

  await sendEmail({
    to: user.email,
    template: "verify-email",
    data: {
      name: user.name ?? "there",
      link: `${env.SITE_URL}/verify-email?token=${token}`,
    },
  });
}

export const authService = {
  async register(input: RegisterInput): Promise<Session> {
    try {
      const existing = await prisma.user.findUnique({ where: { email: input.email } });
      if (existing) {
        throw new AppError(409, "An account with this email already exists", "email_taken");
      }

      const passwordHash = await hashPassword(input.password);
      const user = await prisma.user.create({
        data: {
          email: input.email,
          name: input.name,
          passwordHash,
          // emailVerified: false, // Default in schema; set true below while verification is disabled
          emailVerified: true,
        },
      });

      // TODO: Re-enable once email provider (Resend) is configured in production
      // await sendVerification(user);

      return await issueSession(user);
    } catch (error) {
      handleServiceError(error, "authService.register");
    }
  },

  async login(input: LoginInput): Promise<Session> {
    try {
      const user = await prisma.user.findUnique({ where: { email: input.email } });
      dummyHashPromise ??= hashPassword("constant-time-dummy-password-guard");

      const isPasswordValid = user?.passwordHash
        ? await verifyPassword(input.password, user.passwordHash)
        : (await verifyPassword(input.password, await dummyHashPromise), false);

      if (!user || !isPasswordValid) {
        throw new AppError(401, "Email or password is incorrect", "invalid_credentials");
      }
      if (user.status === "SUSPENDED") {
        throw new AppError(403, "This account is suspended", "suspended");
      }

      return await issueSession(user);
    } catch (error) {
      handleServiceError(error, "authService.login");
    }
  },

  /**
   * Verifies a Google Identity Services ID token, provisions a new user if none exists,
   * or links seamlessly to an existing account with the same verified email.
   */
  async loginWithGoogle(input: GoogleAuthInput): Promise<Session> {
    try {
      const client = getGoogleClient();
      let payload;
      try {
        const ticket = await client.verifyIdToken({
          idToken: input.idToken,
          audience: env.GOOGLE_CLIENT_ID,
        });
        payload = ticket.getPayload();
      } catch {
        throw new AppError(401, "Invalid or expired Google token", "invalid_oauth_token");
      }

      if (!payload?.email || !payload.email_verified) {
        throw new AppError(401, "Google account email is missing or unverified", "unverified_oauth_email");
      }

      const normalizedEmail = payload.email.trim().toLowerCase();
      let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: normalizedEmail,
            name: payload.name?.trim().slice(0, 80) ?? null,
            emailVerified: true,
          },
        });
      } else {
        if (user.status === "SUSPENDED") {
          throw new AppError(403, "This account is suspended", "suspended");
        }
        // Backfill verification status or missing display name on existing accounts
        if (!user.emailVerified || (!user.name && payload.name)) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: {
              emailVerified: true,
              name: user.name ?? payload.name?.trim().slice(0, 80) ?? null,
            },
          });
        }
      }

      return await issueSession(user);
    } catch (error) {
      handleServiceError(error, "authService.loginWithGoogle");
    }
  },

  /**
   * Rotates the refresh token. Presenting an already-revoked token invalidates
   * the entire active token family to mitigate replay/theft attacks.
   */
  async refresh(refreshToken: string): Promise<Session> {
    try {
      const record = await prisma.refreshToken.findUnique({
        where: { tokenHash: hashToken(refreshToken) },
        include: { user: true },
      });

      if (!record) {
        throw new AppError(401, "Invalid refresh token", "invalid_token");
      }
      if (record.revokedAt) {
        await prisma.refreshToken.updateMany({
          where: { userId: record.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        throw new AppError(401, "Invalid refresh token", "invalid_token");
      }
      if (record.expiresAt < new Date()) {
        throw new AppError(401, "Session expired. Sign in again.", "invalid_token");
      }
      if (record.user.status === "SUSPENDED") {
        throw new AppError(403, "This account is suspended", "suspended");
      }

      await prisma.refreshToken.update({
        where: { id: record.id },
        data: { revokedAt: new Date() },
      });

      return await issueSession(record.user);
    } catch (error) {
      handleServiceError(error, "authService.refresh");
    }
  },

  async logout(refreshToken: string): Promise<void> {
    try {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(refreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } catch (error) {
      handleServiceError(error, "authService.logout");
    }
  },

  async verifyEmail(token: string): Promise<void> {
    try {
      const record = await prisma.emailToken.findUnique({ where: { tokenHash: hashToken(token) } });
      if (!record || record.type !== "VERIFY_EMAIL" || record.usedAt || record.expiresAt < new Date()) {
        throw new AppError(400, "This verification link is invalid or has expired", "invalid_token");
      }

      await prisma.$transaction([
        prisma.emailToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
        prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } }),
      ]);
    } catch (error) {
      handleServiceError(error, "authService.verifyEmail");
    }
  },

  async resendVerification(userId: string): Promise<void> {
    try {
      // TODO: Re-enable once email verification is active
      // const user = await prisma.user.findUnique({ where: { id: userId } });
      // if (!user) throw new AppError(404, "Account not found", "not_found");
      // if (user.emailVerified) return;
      // await sendVerification(user);
      void userId;
      void sendVerification;
    } catch (error) {
      handleServiceError(error, "authService.resendVerification");
    }
  },

  /**
   * Always resolves with 204 semantics so callers cannot enumerate registered emails.
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user?.passwordHash || user.status === "SUSPENDED") {
        return;
      }

      const token = randomToken();
      await prisma.emailToken.create({
        data: {
          userId: user.id,
          type: "RESET_PASSWORD",
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + RESET_TTL_MS),
        },
      });

      await sendEmail({
        to: user.email,
        template: "reset-password",
        data: {
          name: user.name ?? "there",
          link: `${env.SITE_URL}/reset-password?token=${token}`,
        },
      });
    } catch (error) {
      handleServiceError(error, "authService.forgotPassword");
    }
  },

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    try {
      const record = await prisma.emailToken.findUnique({ where: { tokenHash: hashToken(input.token) } });
      if (!record || record.type !== "RESET_PASSWORD" || record.usedAt || record.expiresAt < new Date()) {
        throw new AppError(400, "This reset link is invalid or has expired", "invalid_token");
      }

      const passwordHash = await hashPassword(input.password);
      await prisma.$transaction([
        prisma.emailToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
        prisma.user.update({ where: { id: record.userId }, data: { passwordHash, emailVerified: true } }),
        prisma.refreshToken.updateMany({
          where: { userId: record.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        }),
      ]);
    } catch (error) {
      handleServiceError(error, "authService.resetPassword");
    }
  },
};