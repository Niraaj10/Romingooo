import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Creator Trips — Travel with Creators & Plan with AI',
  description: 'Shareable creator group trips and AI-powered itineraries for India.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-sky-100 text-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}
