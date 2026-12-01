import type { Request, RequestHandler } from "express";
import { env } from "../config/env";
import { redis } from "../lib/redis";
import { AppError } from "./errors";

interface Options {
  /** Name used in the Redis key, e.g. "planner". */
  name: string;
  limit: number;
  windowSec: number;
  /** Who is being limited. Defaults to the client IP. */
  key?: (req: Request) => string;
}

/** Fixed-window limiter backed by Redis (INCR + EXPIRE). Fails open if Redis is down. */
export function rateLimit({ name, limit, windowSec, key }: Options): RequestHandler {
  return async (req, res, next) => {
    if (env.NODE_ENV === "test" && !process.env.TEST_RATE_LIMITS) return next();
    const who = key?.(req) ?? req.ip ?? "unknown";
    const redisKey = `rl:${name}:${who}`;
    try {
      const count = await redis.incr(redisKey);
      if (count === 1) await redis.expire(redisKey, windowSec);
      if (count > limit) {
        const ttl = await redis.ttl(redisKey);
        res.setHeader("Retry-After", String(Math.max(ttl, 1)));
        throw new AppError(429, "Too many requests. Try again later.", "rate_limited");
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
      // Redis unavailable: do not block users, but this should alert in production.
    }
    next();
  };
}
