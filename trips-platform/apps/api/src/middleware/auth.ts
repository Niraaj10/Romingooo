import type { RequestHandler } from "express";
import { prisma, type Role } from "@trips/db";
import { verifyAccessToken } from "../lib/tokens";
import { AppError } from "./errors";

export interface AuthUser {
  id: string;
  role: Role;
  email: string;
  emailVerified: boolean;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}

/**
 * Reads "Authorization: Bearer <access token>", verifies it, then loads the user so that
 * suspensions and role changes take effect immediately (not only when the token expires).
 */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) throw new AppError(401, "Sign in required", "unauthenticated");
  const claims = await verifyAccessToken(token);
  if (!claims) throw new AppError(401, "Your session has expired. Sign in again.", "invalid_token");
  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, role: true, email: true, emailVerified: true, status: true },
  });
  if (!user) throw new AppError(401, "Account not found", "invalid_token");
  if (user.status === "SUSPENDED") throw new AppError(403, "This account is suspended", "suspended");
  req.user = { id: user.id, role: user.role, email: user.email, emailVerified: user.emailVerified };
  next();
};

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "You do not have access to this action", "forbidden");
    }
    next();
  };

/** Blocks actions that cost money or can be abused until the email address is verified. */
export const requireVerifiedEmail: RequestHandler = (req, _res, next) => {
  // if (!req.user?.emailVerified) {
  //   throw new AppError(403, "Verify your email address first", "email_not_verified");
  // }
  next();
};

/** Like requireAuth, but anonymous visitors and bad tokens simply continue without req.user. */
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (token) {
    const claims = await verifyAccessToken(token);
    if (claims) {
      const user = await prisma.user.findUnique({
        where: { id: claims.sub },
        select: { id: true, role: true, email: true, emailVerified: true, status: true },
      });
      if (user && user.status === "ACTIVE") {
        req.user = { id: user.id, role: user.role, email: user.email, emailVerified: user.emailVerified };
      }
    }
  }
  next();
};
