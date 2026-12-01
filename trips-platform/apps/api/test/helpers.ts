import { prisma } from "@trips/db";
import request from "supertest";
import { createApp } from "../src/app";
import { hashPassword } from "../src/lib/password";
import { hashToken, randomToken } from "../src/lib/tokens";
import { redis } from "../src/lib/redis";

export const app = createApp();
export const api = () => request(app);

const TABLES = [
  "AuditLog", "TripEvent", "Guide", "Stop", "ItineraryDay", "Itinerary", "Place", "PlannerRequest", "TripMedia",
  "TripCost", "Trip", "CreatorProfile", "EmailToken", "RefreshToken", "User",
];

export async function resetData(): Promise<void> {
  await prisma.$executeRawUnsafe(`TRUNCATE ${TABLES.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`);
  await redis.flushdb();
}

export const PASSWORD = "correct horse battery";

/** Registers through the API and returns the session. Optionally marks the email verified. */
export async function signUp(email: string, opts: { verified?: boolean; name?: string } = {}) {
  const res = await api().post("/auth/register").send({ email, password: PASSWORD, name: opts.name ?? "Test User" });
  if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  if (opts.verified !== false) await prisma.user.update({ where: { email }, data: { emailVerified: true } });
  return { userId: res.body.user.id as string, token: res.body.accessToken as string, refreshToken: res.body.refreshToken as string, email };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function makeAdmin(email = "admin@example.com") {
  const user = await prisma.user.create({ data: { email, name: "Admin", role: "ADMIN", emailVerified: true, passwordHash: await hashPassword(PASSWORD) } });
  const login = await api().post("/auth/login").send({ email, password: PASSWORD });
  return { userId: user.id, token: login.body.accessToken as string };
}

/** A signed-in creator whose application an admin has approved (through the real endpoints). */
export async function makeCreator(email: string, handle: string, admin: { token: string }) {
  const user = await signUp(email);
  const applied = await api().post("/creators/apply").set(bearer(user.token)).send({ handle, whatsappNumber: "+91 98765 43210", followers: 20000 });
  if (applied.status !== 201) throw new Error(`apply failed: ${applied.status} ${JSON.stringify(applied.body)}`);
  const approved = await api().post(`/admin/creators/${applied.body.id}/approve`).set(bearer(admin.token)).send({});
  if (approved.status !== 200) throw new Error(`approve failed: ${approved.status}`);
  return { ...user, profileId: applied.body.id as string };
}

export const tripPayload = (over: Record<string, unknown> = {}) => ({
  title: "Spiti Valley 7 Days",
  destination: "Spiti",
  startDate: "2027-06-01",
  endDate: "2027-06-07",
  description: "A week in the cold desert.",
  pricePerSlotInr: 18000,
  totalSlots: 10,
  difficulty: "moderate",
  inclusions: ["Stay", "Breakfast"],
  exclusions: ["Flights"],
  termsText: "Full refund up to 15 days before departure.",
  costs: [{ category: "stay", amountInr: 9000 }, { category: "transport", amountInr: 6000 }],
  ...over,
});

export const itineraryPayload = () => ({
  days: [
    { dayNumber: 1, title: "Arrive in Kaza", stops: [{ name: "Kaza market", durationMin: 60, costEstimateInr: 500 }, { name: "Key Monastery", durationMin: 120, costEstimateInr: 200 }] },
    { dayNumber: 2, title: "Langza and Hikkim", stops: [{ name: "Langza", durationMin: 180, costEstimateInr: 800 }] },
  ],
});

/** Creates, fills, submits and approves a trip so it is live. */
export async function makeLiveTrip(creator: { token: string }, admin: { token: string }, over: Record<string, unknown> = {}) {
  const created = await api().post("/trips").set(bearer(creator.token)).send(tripPayload(over));
  if (created.status !== 201) throw new Error(`create trip failed: ${created.status} ${JSON.stringify(created.body)}`);
  const id = created.body.id as string;
  await api().put(`/trips/${id}/itinerary`).set(bearer(creator.token)).send(itineraryPayload()).expect(200);
  await api().post(`/trips/${id}/submit`).set(bearer(creator.token)).expect(200);
  await api().post(`/admin/trips/${id}/approve`).set(bearer(admin.token)).send({}).expect(200);
  return { id, slug: created.body.slug as string };
}

/** Inserts a known one-time token so tests do not need to read emails. */
export async function plantEmailToken(userId: string, type: "VERIFY_EMAIL" | "RESET_PASSWORD", expiresInMs = 3_600_000) {
  const token = randomToken();
  await prisma.emailToken.create({ data: { userId, type, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + expiresInMs) } });
  return token;
}

export async function waitFor<T>(fn: () => Promise<T | undefined | false>, ms = 15_000, step = 150): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error("timed out waiting for condition");
    await new Promise((r) => setTimeout(r, step));
  }
}
