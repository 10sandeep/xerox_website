import type { MetadataRoute } from "next";
import { absoluteUrl, indexingEnabled } from "@/lib/seo/config";

/**
 * /robots.txt
 *
 * Order, tracking and auth pages are NOT disallowed here on purpose: they
 * carry a `noindex` meta tag and X-Robots-Tag header, and crawlers must be
 * able to fetch a page to see its noindex. Disallow is used for paths that
 * should never be fetched at all (APIs, private file storage, accounts).
 */
export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled) {
    // No NEXT_PUBLIC_SITE_URL (local/preview build): keep everything out of search.
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/uploads/", "/files/", "/account/", "/dashboard/", "/admin/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
