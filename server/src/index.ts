import { createApp } from './app.js';
import { env } from './config/env.js';
import { startPlannerWorker } from './worker/plannerWorker.js';
import { redis } from './lib/redis.js';

const app = createApp();
const worker = env.runWorker ? startPlannerWorker() : null;

const server = app.listen(env.port, () => {
  console.log(`[server] API running on http://localhost:${env.port}`);
});

async function shutdown() {
  if (worker) await worker.close();
  await redis.quit();
  server.close(() => process.exit(0));
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
