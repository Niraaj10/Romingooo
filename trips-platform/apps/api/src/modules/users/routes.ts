import { Router } from "express";
import { z } from "zod";
import { UpdateMeInput } from "@trips/shared";
import { requireAuth } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { usersService } from "./service";

export const usersRouter: Router = Router();

const DeleteMeInput = z.object({
  password: z.string().min(1).max(128),
});

// ---------- Current User Account ----------
usersRouter.get("/me", requireAuth, async (req, res) => {
  const profile = await usersService.getMe(req.user!.id);
  res.json(profile);
});

usersRouter.patch("/me", requireAuth, validateBody(UpdateMeInput), async (req, res) => {
  const updated = await usersService.updateMe(req.user!.id, req.body.name);
  res.json(updated);
});

usersRouter.delete("/me", requireAuth, validateBody(DeleteMeInput), async (req, res) => {
  await usersService.deleteMe(req.user!.id, req.body.password);
  res.status(204).end();
});