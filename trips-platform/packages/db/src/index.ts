import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __tripsPrisma: PrismaClient | undefined;
}

/** Creates a client that talks to PostgreSQL through the pg driver adapter. */
export function createPrisma(connectionString: string | undefined = process.env.DATABASE_URL): PrismaClient {
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

function client(): PrismaClient {
  globalThis.__tripsPrisma ??= createPrisma();
  return globalThis.__tripsPrisma;
}

/**
 * Lazily created singleton. The client is only built on first use, so the
 * environment (.env) can be loaded before DATABASE_URL is read.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const c = client();
    const value = Reflect.get(c, prop, c);
    return typeof value === "function" ? value.bind(c) : value;
  },
});

export * from "@prisma/client";
