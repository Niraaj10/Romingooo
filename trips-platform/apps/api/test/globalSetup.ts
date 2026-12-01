import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";

/**
 * Builds a clean test schema from the migration SQL before the run.
 * Requires an empty or disposable database named trips_test.
 */
export default async function setup(): Promise<void> {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://trips:trips@localhost:5432/trips_test";
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  const sql = readFileSync(resolve(__dirname, "../../../packages/db/prisma/migrations/20261127000000_init/migration.sql"), "utf8");
  await client.query(sql);
  await client.end();
}
