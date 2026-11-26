import { Redis } from 'ioredis';
import { env } from '../config/env.js';

const isTls = env.redisUrl.startsWith('rediss://');

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  ...(isTls ? { tls: {} } : {}),
});
