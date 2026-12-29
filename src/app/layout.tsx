import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RUPVELLE — Wear Your Grace",
    template: "%s | RUPVELLE",
  },
  description:
    "RUPVELLE — Premium fashion & lifestyle e-commerce. Ivory, deep maroon and soft gold editorial shopping experience. Cash on Delivery available in Bangladesh.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://rupvelle.vercel.app",
  ),
  openGraph: {
    title: "RUPVELLE — Wear Your Grace",
    description: "Premium fashion & lifestyle e-commerce.",
    type: "website",
    siteName: "RUPVELLE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
