import { env } from "../env";
import type { LlmProvider } from "./adapter";
import { GeminiProvider } from "./gemini";
import { MockLlmProvider } from "./mock";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Spaces requests out so a free-tier requests-per-minute limit is not exceeded. */
class RateGate {
  private next = 0;
  constructor(private readonly intervalMs: number) {}
  async wait(): Promise<void> {
    const now = Date.now();
    const at = Math.max(now, this.next);
    this.next = at + this.intervalMs;
    if (at > now) await sleep(at - now);
  }
}

export function createLlmProvider(): LlmProvider {
  switch (env.LLM_PROVIDER) {
    case "mock":
      return new MockLlmProvider();
    case "gemini": {
      if (!env.GEMINI_API_KEY || !env.GEMINI_MODEL) throw new Error("GEMINI_API_KEY and GEMINI_MODEL are required when LLM_PROVIDER=gemini");
      const inner = new GeminiProvider(env.GEMINI_API_KEY, env.GEMINI_MODEL);
      const gate = new RateGate(Math.ceil(60_000 / env.LLM_REQUESTS_PER_MINUTE));
      return { generateItinerary: async (input, style) => (await gate.wait(), inner.generateItinerary(input, style)) };
    }
  }
}
