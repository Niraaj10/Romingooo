import { prisma } from "@trips/db";
import { describe, expect, it } from "vitest";
import { api, bearer, makeAdmin, PASSWORD, plantEmailToken, signUp } from "./helpers";

describe("auth", () => {
  it("registers, signs in and reads the profile", async () => {
    const reg = await api().post("/auth/register").send({ email: "Asha@Example.com", password: PASSWORD, name: "Asha" });
    expect(reg.status).toBe(201);
    expect(reg.body.user).toMatchObject({ email: "asha@example.com", role: "TRAVELLER", emailVerified: false });
    expect(reg.body.user.passwordHash).toBeUndefined();

    const login = await api().post("/auth/login").send({ email: "asha@example.com", password: PASSWORD });
    expect(login.status).toBe(200);
    const me = await api().get("/me").set(bearer(login.body.accessToken));
    expect(me.status).toBe(200);
    expect(me.body.email).toBe("asha@example.com");
  });

  it("rejects weak passwords, duplicate emails and wrong passwords", async () => {
    expect((await api().post("/auth/register").send({ email: "a@example.com", password: "short" })).status).toBe(400);
    await signUp("dup@example.com");
    const dup = await api().post("/auth/register").send({ email: "dup@example.com", password: PASSWORD });
    expect(dup.status).toBe(409);
    expect(dup.body.error).toBe("email_taken");
    const bad = await api().post("/auth/login").send({ email: "dup@example.com", password: "wrong password here" });
    expect(bad.status).toBe(401);
    const unknown = await api().post("/auth/login").send({ email: "nobody@example.com", password: PASSWORD });
    expect(unknown.status).toBe(401);
    expect(unknown.body.error).toBe("invalid_credentials");
  });

  it("requires a valid bearer token", async () => {
    expect((await api().get("/me")).status).toBe(401);
    expect((await api().get("/me").set(bearer("not-a-token"))).status).toBe(401);
  });

  it("rotates refresh tokens and revokes the family when an old one is reused", async () => {
    const u = await signUp("r@example.com");
    const first = await api().post("/auth/refresh").send({ refreshToken: u.refreshToken });
    expect(first.status).toBe(200);
    expect(first.body.refreshToken).not.toBe(u.refreshToken);

    const reuse = await api().post("/auth/refresh").send({ refreshToken: u.refreshToken });
    expect(reuse.status).toBe(401);
    // The newer token was revoked too (possible theft).
    const after = await api().post("/auth/refresh").send({ refreshToken: first.body.refreshToken });
    expect(after.status).toBe(401);
  });

  it("logs out by revoking the refresh token", async () => {
    const u = await signUp("l@example.com");
    expect((await api().post("/auth/logout").send({ refreshToken: u.refreshToken })).status).toBe(204);
    expect((await api().post("/auth/refresh").send({ refreshToken: u.refreshToken })).status).toBe(401);
  });

  it("verifies email with a one-time token", async () => {
    const u = await signUp("v@example.com", { verified: false });
    const token = await plantEmailToken(u.userId, "VERIFY_EMAIL");
    expect((await api().post("/auth/verify-email").send({ token })).status).toBe(204);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: u.userId } })).emailVerified).toBe(true);
    // one-time
    expect((await api().post("/auth/verify-email").send({ token })).status).toBe(400);
  });

  it("rejects expired verification tokens", async () => {
    const u = await signUp("e@example.com", { verified: false });
    const token = await plantEmailToken(u.userId, "VERIFY_EMAIL", -1000);
    expect((await api().post("/auth/verify-email").send({ token })).status).toBe(400);
  });

  it("queues a verification email on register", async () => {
    const { emailQueue } = await import("../src/lib/queue");
    await signUp("q@example.com", { verified: false });
    const counts = await emailQueue.getJobCounts("waiting", "active", "completed", "failed", "delayed");
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(1);
  });

  it("forgot-password never reveals whether an email exists", async () => {
    await signUp("f@example.com");
    expect((await api().post("/auth/forgot-password").send({ email: "f@example.com" })).status).toBe(204);
    expect((await api().post("/auth/forgot-password").send({ email: "ghost@example.com" })).status).toBe(204);
  });

  it("resets the password and signs the user out everywhere", async () => {
    const u = await signUp("p@example.com");
    const token = await plantEmailToken(u.userId, "RESET_PASSWORD");
    const newPassword = "a brand new passphrase";
    expect((await api().post("/auth/reset-password").send({ token, password: newPassword })).status).toBe(204);
    expect((await api().post("/auth/refresh").send({ refreshToken: u.refreshToken })).status).toBe(401);
    expect((await api().post("/auth/login").send({ email: "p@example.com", password: PASSWORD })).status).toBe(401);
    expect((await api().post("/auth/login").send({ email: "p@example.com", password: newPassword })).status).toBe(200);
    // a verify token cannot be used as a reset token
    const verifyToken = await plantEmailToken(u.userId, "VERIFY_EMAIL");
    expect((await api().post("/auth/reset-password").send({ token: verifyToken, password: newPassword })).status).toBe(400);
  });

  it("blocks suspended users immediately, even with a valid token", async () => {
    const admin = await makeAdmin();
    const u = await signUp("s@example.com");
    expect((await api().get("/me").set(bearer(u.token))).status).toBe(200);
    expect((await api().post(`/admin/users/${u.userId}/suspend`).set(bearer(admin.token))).status).toBe(204);
    const res = await api().get("/me").set(bearer(u.token));
    expect(res.status).toBe(403);
    expect(res.body.error).toBe("suspended");
    expect((await api().post("/auth/login").send({ email: "s@example.com", password: PASSWORD })).status).toBe(403);
    expect((await api().post(`/admin/users/${u.userId}/restore`).set(bearer(admin.token))).status).toBe(204);
    expect((await api().post("/auth/login").send({ email: "s@example.com", password: PASSWORD })).status).toBe(200);
  });

  it("updates the profile and deletes the account with the password", async () => {
    const u = await signUp("d@example.com");
    expect((await api().patch("/me").set(bearer(u.token)).send({ name: "New Name" })).body.name).toBe("New Name");
    expect((await api().delete("/me").set(bearer(u.token)).send({ password: "wrong wrong wrong" })).status).toBe(401);
    expect((await api().delete("/me").set(bearer(u.token)).send({ password: PASSWORD })).status).toBe(204);
    expect(await prisma.user.findUnique({ where: { id: u.userId } })).toBeNull();
  });
});
