// Usage: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' pnpm --filter @trips/api create-admin
import { prisma } from "@trips/db";
import { Email, Password } from "@trips/shared";
import "../config/env";
import { hashPassword } from "../lib/password";

const email = Email.parse(process.env.ADMIN_EMAIL);
const password = Password.parse(process.env.ADMIN_PASSWORD);
const passwordHash = await hashPassword(password);

const user = await prisma.user.upsert({
  where: { email },
  update: { role: "ADMIN", passwordHash, emailVerified: true, status: "ACTIVE" },
  create: { email, name: "Admin", role: "ADMIN", passwordHash, emailVerified: true },
});
console.log(`Admin ready: ${user.email} (${user.id})`);
await prisma.$disconnect();
