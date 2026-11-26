import { Queue } from 'bullmq';
import { PLANNER_QUEUE_NAME } from '@trips/shared';
import { redis } from './redis.js';

export const plannerQueue = new Queue(PLANNER_QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: { count: 50 },
    removeOnFail: { count: 100 },
  },
});
