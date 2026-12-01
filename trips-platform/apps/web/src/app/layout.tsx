import type { Metadata } from "next";
import "./globals.css";
// import { Inter_Tight, Playfair_Display } from "next/font/google";


// const interTight = Inter_Tight({
//   subsets: ["latin"],
//   weight: ["400", "500", "600", "700"],
//   variable: "--font-sans",
//   display: "swap",
// });
//
// const playfairDisplay = Playfair_Display({
//   subsets: ["latin"],
//   style: ["italic"],
//   weight: ["600"],
//   variable: "--font-serif",
//   display: "swap",
// });

export const metadata: Metadata = {
  title: "Creator Trips",
  description: "Trips led by travel creators, plus an AI trip planner.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
