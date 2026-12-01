import { Router } from "express";
import { PresignInput } from "@trips/shared";
import { presignImageUpload } from "../../lib/storage";
import { requireAuth, requireRole } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rateLimit";
import { validateBody } from "../../middleware/validate";

export const mediaRouter: Router = Router();

/**
 * Generates signed Cloudinary upload parameters so an approved creator
 * can upload an image directly from the browser/client to Cloudinary.
 */
mediaRouter.post(
  "/media/presign",
  requireAuth,
  requireRole("CREATOR"),
  rateLimit({
    name: "presign",
    limit: 60,
    windowSec: 3600,
    key: (req) => req.user?.id ?? req.ip ?? "unknown",
  }),
  validateBody(PresignInput),
  async (req, res) => {
    const payload = await presignImageUpload(req.user!.id, req.body.contentType, req.body.sizeBytes);
    res.json(payload);
  },
);
