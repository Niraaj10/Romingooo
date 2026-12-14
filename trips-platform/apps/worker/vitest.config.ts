import { defineConfig } from "vitest/config";

// Needs PostgreSQL (see docker-compose.yml). Uses a separate database: trips_test.
export default defineConfig({
  test: {
    name: "worker",
    environment: "node",
    fileParallelism: false,
    env: {
      NODE_ENV: "test",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://trips:trips@localhost:5432/trips_test",
      REDIS_URL: process.env.TEST_REDIS_URL ?? "redis://localhost:6379/1",
    },
  },
});
