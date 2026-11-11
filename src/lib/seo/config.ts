/**
 * SEO configuration shared by metadata, sitemap, robots and structured data.
 *
 * NEXT_PUBLIC_SITE_URL must be the live origin (e.g. https://www.example.in,
 * no trailing slash). Until it is set, every page is served with `noindex`
 * and robots.txt blocks crawling, so a preview or local build can never be
 * indexed with localhost canonical URLs.
 */
const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");

export const siteUrl = rawUrl || "http://localhost:3000";

/** True only when a real public origin is configured. */
export const indexingEnabled = Boolean(rawUrl) && process.env.NEXT_PUBLIC_DISABLE_INDEXING !== "true";

export const absoluteUrl = (path = "/") => new URL(path, `${siteUrl}/`).toString();

/**
 * Service-area claims. The delivery zones in lib/data/coverage.ts are still
 * SAMPLE data, so location claims stay out of search results until this is
 * set to true:
 *  - /printing-in-bhubaneswar is served with noindex and left out of the sitemap
 *  - Service schema omits `areaServed`
 * TODO(launch): set to true once delivery in these cities is actually live.
 */
export const serviceArea = {
  confirmed: false,
  region: "Odisha",
  city: "Bhubaneswar",
} as const;

/** Values that are still placeholders must never reach structured data. */
export const isRealValue = (v: string | undefined | null) =>
  Boolean(v) && !/example\.com|placeholder|\[|^#$|0{5}/i.test(v as string);

/** Google tools. Each one is off until its env var is set. */
export const googleTools = {
  /** Search Console HTML-tag verification: only the content="…" value. */
  searchConsoleToken: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || null,
  /** GA4 measurement ID, e.g. G-XXXXXXXXXX. Ignored when GTM is set (configure GA4 inside GTM instead). */
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID?.trim() || null,
  /** Google Tag Manager container ID, e.g. GTM-XXXXXXX. */
  gtmId: process.env.NEXT_PUBLIC_GTM_ID?.trim() || null,
} as const;

/** Last content review of the static landing pages (sitemap lastmod). */
export const landingPagesUpdated = "2026-11-11";
