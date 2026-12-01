import { defineConfig } from "vitest/config";

// Integration tests: need PostgreSQL and Redis (see docker-compose.yml).
// They use a separate database (trips_test) and Redis database 1, and wipe both between tests.
export default defineConfig({
  test: {
    name: "api",
    environment: "node",
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
    globalSetup: ["./test/globalSetup.ts"],
    setupFiles: ["./test/setup.ts"],
    env: {
      NODE_ENV: "test",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://trips:trips@localhost:5432/trips_test",
      REDIS_URL: process.env.TEST_REDIS_URL ?? "redis://localhost:6379/1",
      JWT_SECRET: "test-secret-test-secret-test-secret-123456",
      SITE_URL: "http://localhost:3000",
      WEB_ORIGIN: "http://localhost:3000",
      EMAIL_PROVIDER: "console",
      LLM_PROVIDER: "mock",
      PLACES_PROVIDER: "none",
      PLANNER_REQUESTS_PER_DAY: "3",
      R2_ACCOUNT_ID: "testaccount",
      R2_ACCESS_KEY_ID: "testkey",
      R2_SECRET_ACCESS_KEY: "testsecret",
      R2_BUCKET: "trips-test",
      R2_PUBLIC_BASE_URL: "https://cdn.example.com",
    },
  },
});
