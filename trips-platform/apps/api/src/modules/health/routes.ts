import { Router } from "express";
import { prisma } from "@trips/db";
import { redis } from "../../lib/redis";

export const healthRouter: Router = Router();

const withTimeout = <T>(promise: Promise<T>, ms = 3000): Promise<T> =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);

healthRouter.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

healthRouter.get("/ready", async (_req, res) => {
  const [db, cache] = await Promise.allSettled([
    withTimeout(prisma.$queryRaw`SELECT 1`),
    withTimeout(redis.ping()),
  ]);

  const ok = db.status === "fulfilled" && cache.status === "fulfilled";
  res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "degraded",
    postgres: db.status === "fulfilled" ? true : String(db.reason),
    redis: cache.status === "fulfilled" ? true : String(cache.reason),
  });
});