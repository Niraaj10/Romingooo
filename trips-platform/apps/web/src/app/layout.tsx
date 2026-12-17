import type { Metadata } from "next";
import { Inter_Tight, Playfair_Display } from "next/font/google";
import "./globals.css";
import { GlobalNavbar } from "@/components/ui/GlobalNavbar";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["600"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Romingooo — AI Travel Planner & Creator Expeditions",
  description:
    "Verified creator-led expeditions across India & instant AI-crafted itineraries.",
};

const themeInitScript = `
  try {
    var saved = JSON.parse(localStorage.getItem('romingooo-theme') || '{}');
    if (saved && saved.state && saved.state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${interTight.variable} ${playfairDisplay.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <GlobalNavbar />
        {children}
      </body>
    </html>
  );
}
