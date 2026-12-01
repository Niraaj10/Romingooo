import { prisma } from "@trips/db";
import { describe, expect, it } from "vitest";
import { api, bearer, makeAdmin, makeCreator, makeLiveTrip, signUp, waitFor } from "./helpers";

async function planFor(token: string) {
  const res = await api().post("/planner/generate").set(bearer(token)).send({ destination: "Coorg", days: 3, budgetInr: 20000, groupType: "friends", pace: "relaxed" });
  const done = await waitFor(async () => {
    const r = await api().get(`/planner/requests/${res.body.requestId}`).set(bearer(token));
    return r.body.status === "DONE" ? r.body : undefined;
  });
  return done.itineraries[0] as { id: string; title: string };
}

describe("trip guides", () => {
  it("saves an AI itinerary as a guide, once", async () => {
    const u = await signUp("g@example.com");
    const it = await planFor(u.token);
    const first = await api().post("/guides").set(bearer(u.token)).send({ itineraryId: it.id });
    expect(first.status).toBe(201);
    expect(first.body).toMatchObject({ title: it.title, visibility: "PRIVATE", itineraryId: it.id });
    expect(first.body.itinerary.days.length).toBeGreaterThan(0);

    const again = await api().post("/guides").set(bearer(u.token)).send({ itineraryId: it.id });
    expect(again.status).toBe(200);
    expect(again.body.id).toBe(first.body.id);

    const list = await api().get("/guides").set(bearer(u.token));
    expect(list.body).toHaveLength(1);
    expect(list.body[0]).toMatchObject({ title: it.title, destination: "Coorg", daysCount: 3 });
  });

  it("does not let users save or read other people's itineraries and guides", async () => {
    const a = await signUp("a@example.com");
    const b = await signUp("b@example.com");
    const it = await planFor(a.token);
    expect((await api().post("/guides").set(bearer(b.token)).send({ itineraryId: it.id })).status).toBe(404);
    const guide = await api().post("/guides").set(bearer(a.token)).send({ itineraryId: it.id });
    expect((await api().get(`/guides/${guide.body.id}`).set(bearer(b.token))).status).toBe(404);
    expect((await api().patch(`/guides/${guide.body.id}`).set(bearer(b.token)).send({ title: "Mine now" })).status).toBe(404);
    expect((await api().delete(`/guides/${guide.body.id}`).set(bearer(b.token))).status).toBe(404);
  });

  it("copies a creator's published itinerary so the traveller can customise it", async () => {
    const admin = await makeAdmin();
    const creator = await makeCreator("c@example.com", "creator_one", admin);
    const trip = await makeLiveTrip(creator, admin);
    const creatorPlan = await prisma.itinerary.findFirstOrThrow({ where: { tripId: trip.id } });

    const u = await signUp("t@example.com");
    const res = await api().post("/guides").set(bearer(u.token)).send({ itineraryId: creatorPlan.id, title: "My Spiti copy" });
    expect(res.status).toBe(201);
    expect(res.body.itineraryId).not.toBe(creatorPlan.id);
    expect(res.body.itinerary).toMatchObject({ source: "CUSTOM", ownerUserId: u.userId, title: "My Spiti copy" });
    expect(res.body.itinerary.days).toHaveLength(2);

    // the traveller can edit their copy without touching the creator's plan
    await api().put(`/itineraries/${res.body.itineraryId}`).set(bearer(u.token)).send({ days: [{ dayNumber: 1, title: "Only day", stops: [{ name: "Chicham Bridge" }] }] }).expect(200);
    expect(await prisma.itineraryDay.count({ where: { itineraryId: creatorPlan.id } })).toBe(2);
  });

  it("shares by link and revokes the link when made private again", async () => {
    const u = await signUp("share@example.com");
    const it = await planFor(u.token);
    const guide = await api().post("/guides").set(bearer(u.token)).send({ itineraryId: it.id });

    const shared = await api().patch(`/guides/${guide.body.id}`).set(bearer(u.token)).send({ visibility: "LINK", title: "Coorg weekend" });
    expect(shared.body).toMatchObject({ visibility: "LINK", title: "Coorg weekend" });
    const token = shared.body.shareToken as string;
    expect(token.length).toBeGreaterThan(15);

    const pub = await api().get(`/guides/shared/${token}`);
    expect(pub.status).toBe(200);
    expect(pub.body.title).toBe("Coorg weekend");
    expect(pub.body.itinerary.days.length).toBeGreaterThan(0);
    expect(JSON.stringify(pub.body)).not.toContain(u.userId);

    // same link again keeps the same token
    const same = await api().patch(`/guides/${guide.body.id}`).set(bearer(u.token)).send({ visibility: "LINK" });
    expect(same.body.shareToken).toBe(token);

    await api().patch(`/guides/${guide.body.id}`).set(bearer(u.token)).send({ visibility: "PRIVATE" }).expect(200);
    expect((await api().get(`/guides/shared/${token}`)).status).toBe(404);
    expect((await api().patch(`/guides/${guide.body.id}`).set(bearer(u.token)).send({})).status).toBe(400);
  });

  it("deletes a guide", async () => {
    const u = await signUp("del@example.com");
    const it = await planFor(u.token);
    const guide = await api().post("/guides").set(bearer(u.token)).send({ itineraryId: it.id });
    expect((await api().delete(`/guides/${guide.body.id}`).set(bearer(u.token))).status).toBe(204);
    expect((await api().get("/guides").set(bearer(u.token))).body).toHaveLength(0);
  });

  it("deleting an account removes the user's guides and itineraries", async () => {
    const u = await signUp("gone@example.com");
    const it = await planFor(u.token);
    await api().post("/guides").set(bearer(u.token)).send({ itineraryId: it.id }).expect(201);
    await api().delete("/me").set(bearer(u.token)).send({ password: "correct horse battery" }).expect(204);
    expect(await prisma.guide.count()).toBe(0);
    expect(await prisma.itinerary.count()).toBe(0);
  });
});
