"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/landing/Navbar";
import { LANDING_CSS } from "@/components/landing/styles";

export function GlobalNavbar() {
  const pathname = usePathname();

  // Landing page renders its own Navbar & LANDING_CSS; hide on /login
  if (pathname === "/" || pathname === "/login") return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
      <Navbar />
    </>
  );
}
