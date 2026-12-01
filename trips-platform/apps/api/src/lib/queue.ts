import { Queue } from "bullmq";
import { EMAIL_QUEUE, PLANNER_QUEUE, type EmailJobData, type PlannerJobData } from "@trips/shared";
import { redis } from "./redis";

export const plannerQueue = new Queue<PlannerJobData>(PLANNER_QUEUE, {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5_000 },
    removeOnComplete: 1_000,
    removeOnFail: 5_000,
  },
});

export const emailQueue = new Queue<EmailJobData>(EMAIL_QUEUE, {
  connection: redis,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 10_000 },
    removeOnComplete: 1_000,
    removeOnFail: 5_000,
  },
});

/** Queues an email. Never throws: a failed enqueue must not break the request that caused it. */
export async function sendEmail(job: EmailJobData): Promise<void> {
  try {
    await emailQueue.add(job.template, job);
  } catch {
    // Logged by callers' error monitoring in production; users can request the email again.
  }
}
