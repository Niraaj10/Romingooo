export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL || '',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  plannerRequestsPerDay: Number(process.env.PLANNER_REQUESTS_PER_DAY || 10),
  runWorker: process.env.RUN_WORKER !== 'false',
};
