import { prisma } from "@trips/db";
import { describe, expect, it } from "vitest";
import { api, bearer, makeAdmin, makeCreator, signUp } from "./helpers";

const application = { handle: "trail.tales", whatsappNumber: "+91 98765 43210", followers: 25000, bio: "Treks and food" };

describe("creator onboarding", () => {
  it("requires login and a verified email", async () => {
    expect((await api().post("/creators/apply").send(application)).status).toBe(401);
    const u = await signUp("unverified@example.com", { verified: false });
    const res = await api().post("/creators/apply").set(bearer(u.token)).send(application);
    expect(res.status).toBe(403);
    expect(res.body.error).toBe("email_not_verified");
  });

  it("validates the application", async () => {
    const u = await signUp("v@example.com");
    const bad = await api().post("/creators/apply").set(bearer(u.token)).send({ handle: "Bad Handle!", whatsappNumber: "123" });
    expect(bad.status).toBe(400);
    expect(bad.body.error).toBe("validation_failed");
  });

  it("stores the WhatsApp number as digits only and starts as pending", async () => {
    const u = await signUp("c@example.com");
    const res = await api().post("/creators/apply").set(bearer(u.token)).send(application);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ handle: "trail.tales", whatsappNumber: "919876543210", status: "PENDING" });
    expect((await api().post("/creators/apply").set(bearer(u.token)).send(application)).status).toBe(409);
    expect((await api().get("/creators/me").set(bearer(u.token))).body.status).toBe("PENDING");
  });

  it("rejects a handle that is already taken", async () => {
    const a = await signUp("a@example.com");
    const b = await signUp("b@example.com");
    await api().post("/creators/apply").set(bearer(a.token)).send(application).expect(201);
    const res = await api().post("/creators/apply").set(bearer(b.token)).send(application);
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("handle_taken");
  });

  it("only admins can review, and approval makes the user a creator", async () => {
    const admin = await makeAdmin();
    const u = await signUp("c@example.com");
    const applied = await api().post("/creators/apply").set(bearer(u.token)).send(application);
    const id = applied.body.id;

    expect((await api().post(`/admin/creators/${id}/approve`).set(bearer(u.token)).send({})).status).toBe(403);
    const list = await api().get("/admin/creators").set(bearer(admin.token));
    expect(list.body.items).toHaveLength(1);

    const approved = await api().post(`/admin/creators/${id}/approve`).set(bearer(admin.token)).send({});
    expect(approved.body.status).toBe("APPROVED");
    expect((await prisma.user.findUniqueOrThrow({ where: { id: u.userId } })).role).toBe("CREATOR");
    // already reviewed
    expect((await api().post(`/admin/creators/${id}/reject`).set(bearer(admin.token)).send({})).status).toBe(409);
    expect((await prisma.auditLog.count({ where: { action: "creator.approve" } }))).toBe(1);
  });

  it("lets a rejected applicant correct the details and apply again", async () => {
    const admin = await makeAdmin();
    const u = await signUp("r@example.com");
    const applied = await api().post("/creators/apply").set(bearer(u.token)).send(application);
    await api().post(`/admin/creators/${applied.body.id}/reject`).set(bearer(admin.token)).send({ note: "Add your Instagram link" }).expect(200);
    const mine = await api().get("/creators/me").set(bearer(u.token));
    expect(mine.body).toMatchObject({ status: "REJECTED", reviewNote: "Add your Instagram link" });
    const again = await api().post("/creators/apply").set(bearer(u.token)).send({ ...application, socialLinks: { instagram: "https://instagram.com/trail.tales" } });
    expect(again.status).toBe(201);
    expect(again.body.status).toBe("PENDING");
  });

  it("makeCreator helper end to end", async () => {
    const admin = await makeAdmin();
    const c = await makeCreator("helper@example.com", "helper_one", admin);
    expect((await api().get("/me").set(bearer(c.token))).body.role).toBe("CREATOR");
  });
});
