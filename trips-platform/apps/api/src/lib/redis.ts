// import { Redis } from "ioredis";
// import { env } from "../config/env";

// // maxRetriesPerRequest must be null for BullMQ connections.
// export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

import { Redis } from "ioredis";
import { env } from "../config/env";

const isTls = env.REDIS_URL.startsWith("rediss://");

// maxRetriesPerRequest must be null for BullMQ connections.
export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  family: 4, // Force IPv4 on Windows/Node 22
  connectTimeout: 5_000,
  ...(isTls ? { tls: { rejectUnauthorized: false } } : {}),
});

redis.on("connect", () => {
  console.log("[api:redis] TCP socket connected");
});

redis.on("ready", () => {
  console.log("[api:redis] Redis authenticated and ready");
});

redis.on("error", (err) => {
  console.error("[api:redis] Redis connection error:", err.message);
});