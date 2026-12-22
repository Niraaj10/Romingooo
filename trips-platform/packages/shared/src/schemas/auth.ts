import { z } from "zod";

export const Email = z.string().trim().toLowerCase().email().max(254);
export const Password = z.string().min(10, "Use at least 10 characters").max(128);

export const RegisterInput = z.object({
  email: Email,
  password: Password,
  name: z.string().trim().min(1).max(80).optional(),
});
export type RegisterInput = z.infer<typeof RegisterInput>;

export const LoginInput = z.object({
  email: Email,
  password: z.string().min(1).max(128),
});
export type LoginInput = z.infer<typeof LoginInput>;

export const GoogleAuthInput = z.object({
  idToken: z.string().min(20, "Google ID token is required"),
});
export type GoogleAuthInput = z.infer<typeof GoogleAuthInput>;

export const RefreshInput = z.object({
  refreshToken: z.string().min(20).max(200),
});
export type RefreshInput = z.infer<typeof RefreshInput>;

export const TokenInput = z.object({
  token: z.string().min(20).max(200),
});
export type TokenInput = z.infer<typeof TokenInput>;

export const ForgotPasswordInput = z.object({
  email: Email,
});
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordInput>;

export const ResetPasswordInput = z.object({
  token: z.string().min(20).max(200),
  password: Password,
});
export type ResetPasswordInput = z.infer<typeof ResetPasswordInput>;

export const UpdateMeInput = z.object({
  name: z.string().trim().min(1).max(80),
});
export type UpdateMeInput = z.infer<typeof UpdateMeInput>;