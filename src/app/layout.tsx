import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { OrderProvider } from "@/lib/store/order-store";
import { ScrollReveal } from "@/components/motion/reveal";
import { revealBootScript } from "@/components/motion/reveal-boot";
import { siteConfig } from "@/lib/config/site";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: `${siteConfig.name}: ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  themeColor: "#dfe5f2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script adds a class to <html> before hydration, hence suppressHydrationWarning.
    <html lang="en" className={dmSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealBootScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        <OrderProvider>{children}</OrderProvider>
        <ScrollReveal />
      </body>
    </html>
  );
}
