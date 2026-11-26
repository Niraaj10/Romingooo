import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { redis } from '../../lib/redis.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  const pong = await redis.ping();
  res.json({ ok: true, redis: pong, timestamp: new Date().toISOString() });
});
