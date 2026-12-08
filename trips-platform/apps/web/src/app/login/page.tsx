"use client";

import { useRouter } from "next/navigation";
import { AuthPage, type LoginFormValues, type RegisterFormValues } from "@/components/auth";

export default function LoginRoutePage() {
  const router = useRouter();

  const handleLogin = async (values: LoginFormValues) => {
    // Wire to your FastAPI/Express auth endpoint (e.g., POST /auth/login)
    console.log("Login payload:", values);
    router.push("/planner");
  };

  const handleRegister = async (values: RegisterFormValues) => {
    // Wire to your registration endpoint (e.g., POST /auth/register)
    console.log("Register payload:", values);
    router.push(values.role === "creator" ? "/creator/onboarding" : "/planner");
  };

  return (
    <AuthPage
      initialMode="login"
      onLogin={handleLogin}
      onRegister={handleRegister}
      onGoogleAuth={(mode) => {
        console.log("Google OAuth initiated in mode:", mode);
      }}
    />
  );
}