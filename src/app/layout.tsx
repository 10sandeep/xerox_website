import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import Script from "next/script";
import { OrderProvider } from "@/lib/store/order-store";
import { AuthGateProvider } from "@/components/auth/auth-gate";
import { ScrollReveal } from "@/components/motion/reveal";
import { revealBootScript } from "@/components/motion/reveal-boot";
import { Analytics } from "@/components/seo/analytics";
import { siteConfig } from "@/lib/config/site";
import { googleTools, indexingEnabled, siteUrl } from "@/lib/seo/config";
import { OG_IMAGE } from "@/lib/seo/metadata";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${siteConfig.name}: ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  // Until NEXT_PUBLIC_SITE_URL is set, nothing is indexable (see lib/seo/config.ts).
  robots: indexingEnabled
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
    : { index: false, follow: false },
  openGraph: { siteName: siteConfig.name, locale: "en_IN", type: "website", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  formatDetection: { telephone: false, email: false, address: false },
  ...(googleTools.searchConsoleToken && { verification: { google: googleTools.searchConsoleToken } }),
};

export const viewport: Viewport = {
  themeColor: "#dfe5f2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script adds a class to <html> before hydration, hence suppressHydrationWarning.
    <html lang="en-IN" className={dmSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealBootScript }} />
      </head>
      <body className="min-h-dvh font-sans" suppressHydrationWarning>
        <OrderProvider>
          <AuthGateProvider>{children}</AuthGateProvider>
        </OrderProvider>
        <ScrollReveal />
        <Analytics />
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
