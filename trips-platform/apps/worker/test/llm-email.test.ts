import { describe, expect, it } from "vitest";
import { GeneratedItinerary, PlannerInput } from "@trips/shared";
import { renderEmail } from "../src/email/templates";
import { parseJsonLoose } from "../src/llm/gemini";
import { MockLlmProvider } from "../src/llm/mock";
import { buildPrompt } from "../src/llm/prompt";

const input = PlannerInput.parse({ destination: "Coorg", days: 3, budgetInr: 20000, groupType: "friends", pace: "relaxed", interests: ["coffee"] });

describe("LLM helpers", () => {
  it("parses JSON even when the model wraps it in code fences", () => {
    expect(parseJsonLoose('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseJsonLoose('{"a":2}')).toEqual({ a: 2 });
    expect(() => parseJsonLoose("not json")).toThrow();
  });

  it("the mock provider's output passes the same validation as real model output", async () => {
    for (const style of ["budget", "balanced", "comfort"] as const) {
      const raw = await new MockLlmProvider().generateItinerary(input, style);
      expect(GeneratedItinerary.safeParse(raw).success).toBe(true);
    }
  });

  it("the prompt carries the request, the style and the safety rules", () => {
    const p = buildPrompt(input, "budget");
    expect(p).toContain("Coorg");
    expect(p).toContain("Exactly 3 days");
    expect(p).toContain("Budget plan");
    expect(p).toContain("Never invent places");
    expect(p).toContain("20000");
  });
});

describe("email templates", () => {
  it("renders every template with a subject, text and html", () => {
    const all = ["verify-email", "reset-password", "creator-approved", "creator-rejected", "trip-approved", "trip-rejected"] as const;
    for (const t of all) {
      const m = renderEmail(t, { name: "Asha", link: "https://example.com/x?token=abc", title: "Spiti", note: "Please add safety notes" });
      expect(m.subject.length).toBeGreaterThan(3);
      expect(m.text.length).toBeGreaterThan(10);
      expect(m.html).toContain("<p>");
    }
  });

  it("escapes user-supplied text in the HTML version", () => {
    const m = renderEmail("trip-rejected", { name: "<script>alert(1)</script>", title: 'A "trip"', note: "<b>x</b>" });
    expect(m.html).not.toContain("<script>");
    expect(m.html).not.toContain("<b>x</b>");
    expect(m.html).toContain("&lt;script&gt;");
  });

  it("puts the link in both text and html", () => {
    const m = renderEmail("verify-email", { name: "A", link: "https://example.com/verify?token=t1" });
    expect(m.text).toContain("https://example.com/verify?token=t1");
    expect(m.html).toContain('href="https://example.com/verify?token=t1"');
  });
});
