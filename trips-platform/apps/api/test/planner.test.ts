import { prisma } from "@trips/db";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { plannerQueue } from "../src/lib/queue";
import { api, bearer, makeAdmin, makeCreator, makeLiveTrip, signUp, waitFor } from "./helpers";

const request = { destination: "Spiti", days: 4, budgetInr: 30000, groupType: "solo", pace: "balanced", interests: ["trekking"] };

async function generateAndWait(token: string, body: object = request) {
  const res = await api().post("/planner/generate").set(bearer(token)).send(body);
  expect(res.status).toBe(202);
  const id = res.body.requestId as string;
  const done = await waitFor(async () => {
    const r = await api().get(`/planner/requests/${id}`).set(bearer(token));
    return r.body.status === "DONE" || r.body.status === "FAILED" ? r.body : undefined;
  });
  return { id, done };
}

describe("AI planner", () => {
  it("needs a login and a verified email, and validates the request", async () => {
    expect((await api().post("/planner/generate").send(request)).status).toBe(401);
    const u = await signUp("unverified@example.com", { verified: false });
    expect((await api().post("/planner/generate").set(bearer(u.token)).send(request)).body.error).toBe("email_not_verified");
    const v = await signUp("ok@example.com");
    expect((await api().post("/planner/generate").set(bearer(v.token)).send({ ...request, days: 0 })).status).toBe(400);
    expect((await api().post("/planner/generate").set(bearer(v.token)).send({ ...request, days: 40 })).status).toBe(400);
    expect((await api().post("/planner/generate").set(bearer(v.token)).send({ ...request, groupType: "crowd" })).status).toBe(400);
  });

  it("queues the request, the worker saves three different plans, and matching creator trips are listed", async () => {
    const admin = await makeAdmin();
    const creator = await makeCreator("c@example.com", "creator_one", admin);
    await makeLiveTrip(creator, admin);
    const u = await signUp("t@example.com");

    const { done } = await generateAndWait(u.token);
    expect(done.status).toBe("DONE");
    expect(done.itineraries.map((i: { style: string }) => i.style).sort()).toEqual(["balanced", "budget", "comfort"]);
    for (const it of done.itineraries) {
      expect(it.source).toBe("AI");
      expect(it.days).toHaveLength(4);
      expect(it.days[0].stops.length).toBeGreaterThan(0);
      expect(it.totalCostMaxInr).toBeGreaterThanOrEqual(it.totalCostMinInr);
    }
    // costs differ between styles
    const mins = new Set(done.itineraries.map((i: { totalCostMinInr: number }) => i.totalCostMinInr));
    expect(mins.size).toBe(3);
    expect(done.matchingTrips).toHaveLength(1);
    expect(done.matchingTrips[0].title).toBe("Spiti Valley 7 Days");

    const list = await api().get("/planner/requests").set(bearer(u.token));
    expect(list.body[0]).toMatchObject({ status: "DONE", destination: "Spiti" });
  });

  it("keeps requests private to their owner", async () => {
    const a = await signUp("a@example.com");
    const b = await signUp("b@example.com");
    const { id } = await generateAndWait(a.token);
    expect((await api().get(`/planner/requests/${id}`).set(bearer(b.token))).status).toBe(403);
    expect((await api().get("/planner/requests/nope").set(bearer(a.token))).status).toBe(404);
  });

  it("rate-limits requests per user per day", async () => {
    process.env.TEST_RATE_LIMITS = "1";
    try {
      const u = await signUp("limit@example.com");
      for (let i = 0; i < 3; i++) {
        expect((await api().post("/planner/generate").set(bearer(u.token)).send({ ...request, destination: `Place ${i}` })).status).toBe(202);
      }
      const res = await api().post("/planner/generate").set(bearer(u.token)).send(request);
      expect(res.status).toBe(429);
      expect(res.headers["retry-after"]).toBeDefined();
    } finally {
      delete process.env.TEST_RATE_LIMITS;
    }
  });

  it("reuses an earlier result for a similar request instead of generating again", async () => {
    const a = await signUp("first@example.com");
    const first = await generateAndWait(a.token);
    // Mark the stored plan so we can tell a cached copy from a fresh generation.
    await prisma.itinerary.updateMany({ where: { plannerRequestId: first.id, style: "budget" }, data: { title: "CACHED PLAN MARKER" } });

    const b = await signUp("second@example.com");
    const second = await generateAndWait(b.token, { ...request, budgetInr: 31000 }); // same 5,000 band
    const budget = second.done.itineraries.find((i: { style: string }) => i.style === "budget");
    expect(budget.title).toBe("CACHED PLAN MARKER");
    expect(second.done.itineraries.every((i: { ownerUserId: string }) => i.ownerUserId === b.userId)).toBe(true);
    expect(second.done.itineraries.map((i: { id: string }) => i.id)).not.toEqual(first.done.itineraries.map((i: { id: string }) => i.id));
  });

  it("marks the request FAILED with a message once all attempts are used", async () => {
    const u = await signUp("fail@example.com");
    const bad = await prisma.plannerRequest.create({ data: { userId: u.userId, preferences: { nonsense: true } } });
    await plannerQueue.add("generate", { requestId: bad.id }, { jobId: bad.id, attempts: 1 });
    const failed = await waitFor(async () => {
      const r = await api().get(`/planner/requests/${bad.id}`).set(bearer(u.token));
      return r.body.status === "FAILED" ? r.body : undefined;
    });
    expect(failed.error).toBeTruthy();
  });

  it("builds a custom plan from days of the three plans", async () => {
    const u = await signUp("mix@example.com");
    const { id, done } = await generateAndWait(u.token);
    const [a, b] = done.itineraries;
    const mix = await api().post(`/planner/requests/${id}/mix`).set(bearer(u.token)).send({
      title: "My mix",
      days: [{ itineraryId: a.id, dayNumber: 1 }, { itineraryId: b.id, dayNumber: 2 }, { itineraryId: a.id, dayNumber: 3 }],
    });
    expect(mix.status).toBe(201);
    expect(mix.body).toMatchObject({ source: "CUSTOM", title: "My mix", daysCount: 3 });
    expect(mix.body.days.map((d: { dayNumber: number }) => d.dayNumber)).toEqual([1, 2, 3]);
    expect(mix.body.days[1].title).toBe(b.days[1].title);
    expect(mix.body.totalCostMinInr).toBeGreaterThan(0);

    const invalid = await api().post(`/planner/requests/${id}/mix`).set(bearer(u.token)).send({ days: [{ itineraryId: a.id, dayNumber: 99 }] });
    expect(invalid.status).toBe(400);
    const foreign = await api().post(`/planner/requests/${id}/mix`).set(bearer(u.token)).send({ days: [{ itineraryId: "someone-elses", dayNumber: 1 }] });
    expect(foreign.status).toBe(400);
  });

  describe("editing itineraries", () => {
    let token = "";
    let itineraryId = "";
    beforeEach(async () => {
      const u = await signUp("edit@example.com");
      token = u.token;
      const { done } = await generateAndWait(u.token);
      itineraryId = done.itineraries[0].id;
    });
    afterEach(() => undefined);

    it("lets the owner add, remove and reorder stops, and recalculates the cost range", async () => {
      const res = await api().put(`/itineraries/${itineraryId}`).set(bearer(token)).send({
        title: "Edited",
        days: [
          { dayNumber: 2, title: "Second", stops: [{ name: "Cafe stop", costEstimateInr: 1000 }] },
          { dayNumber: 1, title: "First", stops: [{ name: "Monastery", costEstimateInr: 1000 }, { name: "Lake", costEstimateInr: 1000 }] },
        ],
      });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ title: "Edited", daysCount: 2, totalCostMinInr: 2700, totalCostMaxInr: 3300 });
      expect(res.body.days.map((d: { title: string }) => d.title)).toEqual(["First", "Second"]);
      expect(res.body.days[0].stops.map((s: { name: string }) => s.name)).toEqual(["Monastery", "Lake"]);
    });

    it("hides other people's itineraries and rejects empty plans", async () => {
      const other = await signUp("other@example.com");
      expect((await api().get(`/itineraries/${itineraryId}`).set(bearer(other.token))).status).toBe(404);
      expect((await api().put(`/itineraries/${itineraryId}`).set(bearer(other.token)).send({ days: [{ dayNumber: 1, title: "x", stops: [{ name: "y" }] }] })).status).toBe(404);
      expect((await api().put(`/itineraries/${itineraryId}`).set(bearer(token)).send({ days: [] })).status).toBe(400);
      expect((await api().get(`/itineraries/${itineraryId}`)).status).toBe(404);
    });
  });

  it("shows a published trip's itinerary to anyone, but not a draft's", async () => {
    const admin = await makeAdmin();
    const creator = await makeCreator("c@example.com", "creator_one", admin);
    const live = await makeLiveTrip(creator, admin);
    const tripRow = await prisma.itinerary.findFirstOrThrow({ where: { tripId: live.id } });
    expect((await api().get(`/itineraries/${tripRow.id}`)).status).toBe(200);
    await api().post(`/trips/${live.id}/close`).set(bearer(creator.token));
    expect((await api().get(`/itineraries/${tripRow.id}`)).status).toBe(404);
  });
});
