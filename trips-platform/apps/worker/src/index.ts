import { prisma } from "@trips/db";
import { logger } from "./lib/logger";
import { startWorkers } from "./start";

const workers = await startWorkers();
logger.info("workers started (planner, email)");

async function shutdown(): Promise<void> {
  await workers.stop();
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
