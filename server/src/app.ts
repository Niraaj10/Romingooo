import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { healthRouter } from './modules/health/routes.js';
import { tripsRouter } from './modules/trips/routes.js';
import { plannerRouter } from './modules/planner/routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', healthRouter);
  app.use('/trips', tripsRouter);
  app.use('/planner', plannerRouter);

  return app;
}
