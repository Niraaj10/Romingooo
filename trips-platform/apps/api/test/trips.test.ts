import { describe, expect, it } from "vitest";
import { api, bearer, itineraryPayload, makeAdmin, makeCreator, makeLiveTrip, signUp, tripPayload } from "./helpers";

async function setup() {
  const admin = await makeAdmin();
  const creator = await makeCreator("creator@example.com", "creator_one", admin);
  return { admin, creator };
}

describe("trip lifecycle", () => {
  it("only approved creators can create trips", async () => {
    const traveller = await signUp("t@example.com");
    expect((await api().post("/trips").set(bearer(traveller.token)).send(tripPayload())).status).toBe(403);
  });

  it("creates a draft, validates input and keeps drafts off the public site", async () => {
    const { creator } = await setup();
    const bad = await api().post("/trips").set(bearer(creator.token)).send(tripPayload({ endDate: "2027-05-01" }));
    expect(bad.status).toBe(400);

    const res = await api().post("/trips").set(bearer(creator.token)).send(tripPayload());
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ status: "DRAFT", slotsLeft: 10, totalSlots: 10 });
    expect(res.body.costs).toHaveLength(2);
    expect((await api().get(`/trips/${res.body.slug}`)).status).toBe(404);
    expect((await api().get("/trips")).body.items).toHaveLength(0);
  });

  it("needs an itinerary before submitting, then goes through admin review", async () => {
    const { admin, creator } = await setup();
    const created = await api().post("/trips").set(bearer(creator.token)).send(tripPayload());
    const id = created.body.id;

    const early = await api().post(`/trips/${id}/submit`).set(bearer(creator.token));
    expect(early.status).toBe(400);
    expect(early.body.error).toBe("itinerary_required");

    const it = await api().put(`/trips/${id}/itinerary`).set(bearer(creator.token)).send(itineraryPayload());
    expect(it.status).toBe(200);
    expect(it.body.days).toHaveLength(2);
    expect(it.body.totalCostMinInr).toBeGreaterThan(0);

    expect((await api().post(`/trips/${id}/submit`).set(bearer(creator.token))).body.status).toBe("PENDING_REVIEW");
    expect((await api().get("/admin/trips").set(bearer(admin.token))).body.items).toHaveLength(1);
    expect((await api().post(`/admin/trips/${id}/approve`).set(bearer(creator.token)).send({})).status).toBe(403);

    // reject sends it back to draft with a note
    const rejected = await api().post(`/admin/trips/${id}/reject`).set(bearer(admin.token)).send({ note: "Add safety notes" });
    expect(rejected.body).toMatchObject({ status: "DRAFT", reviewNote: "Add safety notes" });
    await api().post(`/trips/${id}/submit`).set(bearer(creator.token)).expect(200);
    const approved = await api().post(`/admin/trips/${id}/approve`).set(bearer(admin.token)).send({});
    expect(approved.body.status).toBe("PUBLISHED");
    expect(approved.body.publishedAt).toBeTruthy();
  });

  it("shows live trips publicly with a ready WhatsApp link and no raw phone field", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);

    const list = await api().get("/trips");
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0]).toMatchObject({ title: "Spiti Valley 7 Days", creatorHandle: "creator_one", soldOut: false });

    const detail = await api().get(`/trips/${trip.slug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.creator.whatsappNumber).toBeUndefined();
    expect(detail.body.itineraries[0].days).toHaveLength(2);
    const url = new URL(detail.body.whatsappUrl);
    expect(url.origin + url.pathname).toBe("https://wa.me/919876543210");
    const message = url.searchParams.get("text")!;
    expect(message).toContain("Spiti Valley 7 Days");
    expect(message).toContain("confirm my booking slot");
    expect(message).toContain(`http://localhost:3000/trips/${trip.slug}`);

    expect((await api().get("/trips").query({ destination: "spit" })).body.items).toHaveLength(1);
    expect((await api().get("/trips").query({ destination: "goa" })).body.items).toHaveLength(0);
  });

  it("updates slots by hand: zero means sold out and hides the WhatsApp link", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);

    const sold = await api().patch(`/trips/${trip.id}/slots`).set(bearer(creator.token)).send({ slotsLeft: 0 });
    expect(sold.body.status).toBe("SOLD_OUT");
    const detail = await api().get(`/trips/${trip.slug}`);
    expect(detail.body).toMatchObject({ soldOut: true, whatsappUrl: null });

    expect((await api().patch(`/trips/${trip.id}/slots`).set(bearer(creator.token)).send({ slotsLeft: 11 })).status).toBe(400);
    expect((await api().patch(`/trips/${trip.id}/slots`).set(bearer(creator.token)).send({ slotsLeft: 4 })).body.status).toBe("PUBLISHED");
  });

  it("adjusts slots left when the total changes", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);
    await api().patch(`/trips/${trip.id}/slots`).set(bearer(creator.token)).send({ slotsLeft: 6 });
    const more = await api().put(`/trips/${trip.id}`).set(bearer(creator.token)).send({ totalSlots: 14 });
    expect(more.body).toMatchObject({ totalSlots: 14, slotsLeft: 10 });
    const fewer = await api().put(`/trips/${trip.id}`).set(bearer(creator.token)).send({ totalSlots: 3 });
    expect(fewer.body).toMatchObject({ totalSlots: 3, slotsLeft: 0, status: "SOLD_OUT" });
  });

  it("edits details and replaces the cost list", async () => {
    const { creator } = await setup();
    const created = await api().post("/trips").set(bearer(creator.token)).send(tripPayload());
    const res = await api().put(`/trips/${created.body.id}`).set(bearer(creator.token)).send({ description: "Updated", costs: [{ category: "food", amountInr: 3000 }] });
    expect(res.body.description).toBe("Updated");
    expect(res.body.costs).toEqual([expect.objectContaining({ category: "food", amountInr: 3000 })]);
  });

  it("keeps creators out of each other's trips", async () => {
    const { admin, creator } = await setup();
    const other = await makeCreator("other@example.com", "other_one", admin);
    const trip = await makeLiveTrip(creator, admin);
    expect((await api().put(`/trips/${trip.id}`).set(bearer(other.token)).send({ title: "Hijacked trip" })).status).toBe(404);
    expect((await api().patch(`/trips/${trip.id}/slots`).set(bearer(other.token)).send({ slotsLeft: 1 })).status).toBe(404);
    expect((await api().get("/creator/trips").set(bearer(other.token))).body).toHaveLength(0);
  });

  it("counts views and WhatsApp clicks for the creator dashboard", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);
    for (let i = 0; i < 3; i++) await api().post(`/trips/${trip.id}/events`).send({ type: "VIEW" }).expect(204);
    await api().post(`/trips/${trip.id}/events`).send({ type: "WHATSAPP_CLICK" }).expect(204);
    expect((await api().post(`/trips/${trip.id}/events`).send({ type: "NOPE" })).status).toBe(400);
    expect((await api().post("/trips/does-not-exist/events").send({ type: "VIEW" })).status).toBe(404);

    const mine = await api().get("/creator/trips").set(bearer(creator.token));
    expect(mine.body[0]).toMatchObject({ views: 3, clicks: 1, status: "PUBLISHED" });
    const stats = await api().get(`/creator/trips/${trip.id}/stats`).query({ days: 7 }).set(bearer(creator.token));
    expect(stats.body).toMatchObject({ totalViews: 3, totalClicks: 1 });
    expect(stats.body.daily).toHaveLength(7);
  });

  it("duplicates a trip into a new draft and closes trips", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);
    await api().patch(`/trips/${trip.id}/slots`).set(bearer(creator.token)).send({ slotsLeft: 2 });

    const copy = await api().post(`/trips/${trip.id}/duplicate`).set(bearer(creator.token));
    expect(copy.status).toBe(201);
    expect(copy.body).toMatchObject({ status: "DRAFT", slotsLeft: 10 });
    expect(copy.body.slug).not.toBe(trip.slug);
    expect(copy.body.costs).toHaveLength(2);
    expect(copy.body.itineraries[0].days).toHaveLength(2);

    const closed = await api().post(`/trips/${trip.id}/close`).set(bearer(creator.token));
    expect(closed.body.status).toBe("CLOSED");
    expect((await api().get(`/trips/${trip.slug}`)).status).toBe(404);
    expect((await api().put(`/trips/${trip.id}`).set(bearer(creator.token)).send({ title: "Cannot edit closed" })).status).toBe(409);
  });

  it("lets an admin suspend a live trip", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);
    expect((await api().post(`/admin/trips/${trip.id}/suspend`).set(bearer(admin.token)).send({ note: "Reported" })).body.status).toBe("CLOSED");
    expect((await api().get(`/trips/${trip.slug}`)).status).toBe(404);
  });

  it("creates upload URLs for images and only accepts our own media URLs", async () => {
    const { admin, creator } = await setup();
    const trip = await makeLiveTrip(creator, admin);

    const presign = await api().post("/media/presign").set(bearer(creator.token)).send({ contentType: "image/jpeg", sizeBytes: 200_000 });
    expect(presign.status).toBe(200);
    expect(presign.body.uploadUrl).toContain("X-Amz-Signature");
    expect(presign.body.publicUrl).toMatch(/^https:\/\/cdn\.example\.com\/trips\//);
    expect((await api().post("/media/presign").set(bearer(creator.token)).send({ contentType: "application/pdf", sizeBytes: 1000 })).status).toBe(400);
    expect((await api().post("/media/presign").set(bearer(creator.token)).send({ contentType: "image/png", sizeBytes: 50_000_000 })).status).toBe(400);

    const add = await api().post(`/trips/${trip.id}/media`).set(bearer(creator.token)).send({ url: presign.body.publicUrl, kind: "COVER" });
    expect(add.status).toBe(201);
    expect((await api().post(`/trips/${trip.id}/media`).set(bearer(creator.token)).send({ url: "https://evil.example.org/x.jpg" })).status).toBe(400);

    expect((await api().get("/trips")).body.items[0].coverUrl).toBe(presign.body.publicUrl);
    expect((await api().delete(`/trips/${trip.id}/media/${add.body.id}`).set(bearer(creator.token))).status).toBe(204);
    expect((await api().get("/trips")).body.items[0].coverUrl).toBeNull();
  });

  it("returns 404 JSON for unknown routes and 400 for bad JSON", async () => {
    expect((await api().get("/nope")).status).toBe(404);
    const bad = await api().post("/auth/login").set("content-type", "application/json").send("{not json");
    expect(bad.status).toBe(400);
  });
});
