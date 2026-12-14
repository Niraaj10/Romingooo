import { prisma } from "@trips/db";
import { EMAIL_QUEUE, PLANNER_QUEUE, type EmailJobData, type PlannerJobData } from "@trips/shared";
import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { env } from "./env";
import { generateItineraries } from "./jobs/generateItineraries";
import { sendEmailJob } from "./jobs/sendEmail";
import { logger } from "./lib/logger";

/** Starts the planner and email workers. Used by the standalone worker and by the API when RUN_WORKER=true. */
export async function startWorkers(): Promise<{ stop: () => Promise<void> }> {
  const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

  const planner = new Worker<PlannerJobData>(PLANNER_QUEUE, generateItineraries, { connection, concurrency: env.PLANNER_CONCURRENCY });
  const email = new Worker<EmailJobData>(EMAIL_QUEUE, sendEmailJob, { connection, concurrency: 5 });

  planner.on("completed", (job) => logger.info({ jobId: job.id }, "planner job done"));
  planner.on("failed", async (job, err) => {
    logger.error({ jobId: job?.id, err: err.message }, "planner job failed");
    // Only mark the request FAILED once all retries are used up.
    if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
      await prisma.plannerRequest
        .update({ where: { id: job.data.requestId }, data: { status: "FAILED", error: err.message.slice(0, 500) } })
        .catch(() => undefined);
    }
  });
  email.on("failed", (job, err) => logger.error({ jobId: job?.id, template: job?.data.template, err: err.message }, "email job failed"));

  return {
    stop: async () => {
      await Promise.allSettled([planner.close(), email.close()]);
      connection.disconnect();
    },
  };
}
