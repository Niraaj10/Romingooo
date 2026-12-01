import { describe, expect, it } from "vitest";
import { api, bearer, makeAdmin, signUp } from "./helpers";

describe("admin", () => {
  it("blocks everyone who is not an admin", async () => {
    expect((await api().get("/admin/creators")).status).toBe(401);
    const u = await signUp("u@example.com");
    for (const path of ["/admin/creators", "/admin/trips", "/admin/audit-log"]) {
      expect((await api().get(path).set(bearer(u.token))).status).toBe(403);
    }
  });

  it("will not suspend yourself, another admin or an unknown user", async () => {
    const admin = await makeAdmin();
    const other = await makeAdmin("admin2@example.com");
    expect((await api().post(`/admin/users/${admin.userId}/suspend`).set(bearer(admin.token))).status).toBe(400);
    expect((await api().post(`/admin/users/${other.userId}/suspend`).set(bearer(admin.token))).status).toBe(403);
    expect((await api().post("/admin/users/nobody/suspend").set(bearer(admin.token))).status).toBe(404);
  });

  it("records admin actions in the audit log, newest first, with paging", async () => {
    const admin = await makeAdmin();
    const a = await signUp("a@example.com");
    const b = await signUp("b@example.com");
    await api().post(`/admin/users/${a.userId}/suspend`).set(bearer(admin.token)).expect(204);
    await api().post(`/admin/users/${b.userId}/suspend`).set(bearer(admin.token)).expect(204);
    await api().post(`/admin/users/${a.userId}/restore`).set(bearer(admin.token)).expect(204);

    const first = await api().get("/admin/audit-log").query({ limit: 2 }).set(bearer(admin.token));
    expect(first.body.items.map((i: { action: string }) => i.action)).toEqual(["user.restore", "user.suspend"]);
    expect(first.body.nextCursor).toBeTruthy();
    const second = await api().get("/admin/audit-log").query({ limit: 2, cursor: first.body.nextCursor }).set(bearer(admin.token));
    expect(second.body.items).toHaveLength(1);
    expect(second.body.nextCursor).toBeNull();
  });

  it("checks health endpoints", async () => {
    expect((await api().get("/health")).body).toEqual({ status: "ok" });
    const ready = await api().get("/ready");
    expect(ready.status).toBe(200);
    expect(ready.body).toMatchObject({ postgres: true, redis: true });
  });
});
