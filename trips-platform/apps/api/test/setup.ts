import { afterAll, beforeAll, beforeEach } from "vitest";
import { prisma } from "@trips/db";
import { startWorkers } from "@trips/worker/start";
import { emailQueue, plannerQueue } from "../src/lib/queue";
import { redis } from "../src/lib/redis";
import { resetData } from "./helpers";

let stop: (() => Promise<void>) | undefined;

beforeAll(async () => {
  stop = (await startWorkers()).stop; // real BullMQ workers, mock LLM, console email
});
beforeEach(async () => {
  await resetData();
});
afterAll(async () => {
  await stop?.();
  await Promise.allSettled([plannerQueue.close(), emailQueue.close()]);
  await prisma.$disconnect();
  redis.disconnect();
});
