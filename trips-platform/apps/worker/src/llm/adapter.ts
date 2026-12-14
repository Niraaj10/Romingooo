import type { ItineraryStyle, PlannerInput } from "@trips/shared";

/**
 * Everything the app knows about an LLM provider. To add one, implement this interface,
 * add its name to LLM_PROVIDER in env.ts and return it from createLlmProvider().
 *
 * The return type is `unknown` on purpose: model output is untrusted and the caller must
 * validate it with the GeneratedItinerary schema before using it.
 */
export interface LlmProvider {
  generateItinerary(input: PlannerInput, style: ItineraryStyle): Promise<unknown>;
}
