import { Router } from "express";
import {
  ForgotPasswordInput,
  GoogleAuthInput,
  LoginInput,
  RefreshInput,
  RegisterInput,
  ResetPasswordInput,
  TokenInput,
} from "@trips/shared";
import { requireAuth } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rateLimit";
import { validateBody } from "../../middleware/validate";
import { authService } from "./service";

export const authRouter: Router = Router();

authRouter.post(
  "/auth/register",
  rateLimit({ name: "register", limit: 10, windowSec: 3600 }),
  validateBody(RegisterInput),
  async (req, res) => {
    const session = await authService.register(req.body);
    res.status(201).json(session);
  },
);

authRouter.post(
  "/auth/login",
  rateLimit({
    name: "login",
    limit: 10,
    windowSec: 900,
    key: (req) => `${req.ip}:${String(req.body?.email ?? "").toLowerCase()}`,
  }),
  validateBody(LoginInput),
  async (req, res) => {
    const session = await authService.login(req.body);
    res.json(session);
  },
);

authRouter.post(
  "/auth/google",
  rateLimit({ name: "google-oauth", limit: 20, windowSec: 900 }),
  validateBody(GoogleAuthInput),
  async (req, res) => {
    const session = await authService.loginWithGoogle(req.body);
    res.json(session);
  },
);

authRouter.post(
  "/auth/refresh",
  rateLimit({ name: "refresh", limit: 60, windowSec: 3600 }),
  validateBody(RefreshInput),
  async (req, res) => {
    const session = await authService.refresh(req.body.refreshToken);
    res.json(session);
  },
);

authRouter.post("/auth/logout", validateBody(RefreshInput), async (req, res) => {
  await authService.logout(req.body.refreshToken);
  res.status(204).end();
});

authRouter.post("/auth/verify-email", validateBody(TokenInput), async (req, res) => {
  await authService.verifyEmail(req.body.token);
  res.status(204).end();
});

authRouter.post(
  "/auth/resend-verification",
  requireAuth,
  rateLimit({ name: "resend", limit: 3, windowSec: 3600, key: (req) => req.user?.id ?? req.ip ?? "unknown" }),
  async (req, res) => {
    await authService.resendVerification(req.user!.id);
    res.status(204).end();
  },
);

authRouter.post(
  "/auth/forgot-password",
  rateLimit({ name: "forgot", limit: 5, windowSec: 3600 }),
  validateBody(ForgotPasswordInput),
  async (req, res) => {
    await authService.forgotPassword(req.body.email);
    res.status(204).end();
  },
);

authRouter.post(
  "/auth/reset-password",
  rateLimit({ name: "reset", limit: 10, windowSec: 3600 }),
  validateBody(ResetPasswordInput),
  async (req, res) => {
    await authService.resetPassword(req.body);
    res.status(204).end();
  },
);