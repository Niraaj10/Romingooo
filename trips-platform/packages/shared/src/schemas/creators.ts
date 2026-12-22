import { z } from "zod";

/** Accepts "+91 98765 43210", "919876543210", etc. Returns digits only, 10 to 15 digits. */
export const WhatsAppNumber = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, "").replace(/^\+/, ""))
  .refine((v) => /^[1-9]\d{9,14}$/.test(v), "Enter the number with country code, for example +91 98765 43210");

export const CreatorApplicationInput = z.object({
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_.]{3,30}$/, "3 to 30 characters: letters, numbers, dot or underscore"),
  bio: z.string().trim().max(500).optional(),
  socialLinks: z.record(z.string().min(1).max(30), z.string().url().max(300)).refine((o) => Object.keys(o).length <= 6, "At most 6 links").optional(),
  followers: z.number().int().min(0).max(1_000_000_000).optional(),
  whatsappNumber: WhatsAppNumber,
});
export type CreatorApplicationInput = z.infer<typeof CreatorApplicationInput>;

/** Admin decision on a creator application or a trip. */
export const ReviewInput = z.object({ note: z.string().trim().max(500).optional() });
export type ReviewInput = z.infer<typeof ReviewInput>;
