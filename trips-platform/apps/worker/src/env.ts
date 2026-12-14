import { config } from "dotenv";
import { z } from "zod";

config({ path: [".env", "../../.env"] });

const Env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z.string().default("info"),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),

  // AI planner
  LLM_PROVIDER: z.enum(["mock", "gemini"]).default("mock"),
  GEMINI_API_KEY: z.string().optional(),
  /** Model name, for example a Gemini Flash model. Required when LLM_PROVIDER=gemini. */
  GEMINI_MODEL: z.string().optional(),
  /** Keeps free-tier rate limits from being exceeded. */
  LLM_REQUESTS_PER_MINUTE: z.coerce.number().int().positive().default(10),
  PLANNER_CONCURRENCY: z.coerce.number().int().positive().default(2),
  PLANNER_CACHE_DAYS: z.coerce.number().int().min(0).default(7),

  // Places
  PLACES_PROVIDER: z.enum(["none", "geoapify"]).default("none"),
  GEOAPIFY_API_KEY: z.string().optional(),

  // Email
  EMAIL_PROVIDER: z.enum(["console", "resend"]).default("console"),
  EMAIL_FROM: z.string().default("Creator Trips <no-reply@example.com>"),
  RESEND_API_KEY: z.string().optional(),
});

export const env = Env.parse(process.env);
