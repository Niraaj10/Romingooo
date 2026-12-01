import { prisma } from "@trips/db";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { emailQueue, plannerQueue } from "./lib/queue";
import { redis } from "./lib/redis";

const app = createApp();
const server = app.listen(env.API_PORT, () => {
  logger.info(`API listening on http://localhost:${env.API_PORT}`);
});

// On free hosting there may be no separate worker process: run the queue workers here.
let stopWorkers: (() => Promise<void>) | undefined;
if (env.RUN_WORKER) {
  const { startWorkers } = await import("@trips/worker/start");
  stopWorkers = (await startWorkers()).stop;
  logger.info("queue workers running inside the API process");
}

async function shutdown(): Promise<void> {
  server.close();
  await stopWorkers?.();
  await Promise.allSettled([plannerQueue.close(), emailQueue.close()]);
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
