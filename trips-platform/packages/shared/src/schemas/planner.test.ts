import { describe, expect, it } from "vitest";
import { buildWhatsAppLink } from "../whatsapp";
import { GeneratedItinerary, PlannerInput } from "./planner";

describe("PlannerInput", () => {
  it("accepts a valid request", () => {
    const r = PlannerInput.safeParse({
      destination: "Spiti",
      days: 7,
      budgetInr: 25000,
      groupType: "solo",
      pace: "balanced",
    });
    expect(r.success).toBe(true);
  });

  it("rejects zero days", () => {
    const r = PlannerInput.safeParse({
      destination: "Spiti",
      days: 0,
      budgetInr: 25000,
      groupType: "solo",
      pace: "balanced",
    });
    expect(r.success).toBe(false);
  });
});

describe("GeneratedItinerary", () => {
  it("rejects a cost range where min is above max", () => {
    const r = GeneratedItinerary.safeParse({
      style: "budget",
      title: "t",
      summary: "s",
      days: [{ dayNumber: 1, title: "d", stops: [{ name: "x", durationMin: 30, costEstimateInr: 0 }] }],
      totalCostMinInr: 500,
      totalCostMaxInr: 100,
    });
    expect(r.success).toBe(false);
  });
});

describe("buildWhatsAppLink", () => {
  it("strips non-digits and encodes the message", () => {
    const url = buildWhatsAppLink({
      number: "+91 98765 43210",
      tripTitle: "Spiti 7D",
      dates: "1-7 Jun",
      tripUrl: "https://example.com/trips/spiti",
    });
    expect(url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("confirm my booking slot for Spiti 7D");
  });
});
