import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SmoothScroll } from "@/components/smooth-scroll";
import "lenis/dist/lenis.css";
import "./globals.css";

export const dynamic = "force-dynamic";

const manrope = localFont({ src: [
  { path: "./fonts/manrope-normal-400.woff2", weight: "400" },
  { path: "./fonts/manrope-normal-500.woff2", weight: "500" },
  { path: "./fonts/manrope-normal-600.woff2", weight: "600" },
  { path: "./fonts/manrope-normal-700.woff2", weight: "700" },
], variable: "--font-sans", display: "swap" });
const cormorant = localFont({ src: [
  { path: "./fonts/cormorant-normal-400.woff2", weight: "400", style: "normal" },
  { path: "./fonts/cormorant-normal-500.woff2", weight: "500", style: "normal" },
  { path: "./fonts/cormorant-normal-600.woff2", weight: "600", style: "normal" },
  { path: "./fonts/cormorant-italic-400.woff2", weight: "400", style: "italic" },
  { path: "./fonts/cormorant-italic-500.woff2", weight: "500", style: "italic" },
], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Karya lokal, cerita istimewa | Dekranasda Bandung", template: "%s | Dekranasda Bandung" },
  description: "Jelajahi fesyen, kriya, dan kuliner karya UMKM Kota Bandung. Temukan pilihanmu dan hubungi pembuatnya langsung melalui WhatsApp.",
  icons: { icon: "/brand/logo.webp" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" className={`${manrope.variable} ${cormorant.variable}`}><body><a className="skip-link" href="#main">Lewati ke konten</a><SmoothScroll />{children}<Analytics /></body></html>;
}
