import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "shinewell.ai — Prenota i Migliori Saloni & Beauty Artist in Italia",
  description:
    "Marketplace italiano di prenotazione online per parrucchieri, make-up artist, centri estetici e barber shop. Powered by Shopify.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={inter.variable}>
      <body className="min-h-screen bg-obsidian text-white selection:bg-shine selection:text-black">
        {children}
      </body>
    </html>
  );
}
