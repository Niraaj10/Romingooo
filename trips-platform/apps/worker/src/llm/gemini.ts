import type { ItineraryStyle, PlannerInput } from "@trips/shared";
import type { LlmProvider } from "./adapter";
import { buildPrompt } from "./prompt";

/**
 * Calls the Gemini REST API (generateContent) and asks for JSON output.
 * NOT TESTED against the live API: the build environment had no internet access.
 * Check the request and response shapes against the current Gemini API docs.
 */
export class GeminiProvider implements LlmProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async generateItinerary(input: PlannerInput, style: ItineraryStyle): Promise<unknown> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": this.apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: buildPrompt(input, style) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
      // 429 and 5xx are retried by the queue's backoff; the body is not logged (may echo the prompt).
      throw new Error(`Gemini request failed with status ${res.status}`);
    }
    const body = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (!text) throw new Error("Gemini returned no text");
    return parseJsonLoose(text);
  }
}

/** Models sometimes wrap JSON in code fences even when asked not to. */
export function parseJsonLoose(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}
