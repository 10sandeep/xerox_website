import type { MetadataRoute } from "next";
import { posts } from "@/lib/seo/blog";
import { absoluteUrl, landingPagesUpdated } from "@/lib/seo/config";
import { isIndexable, landingPages } from "@/lib/seo/landing-pages";
import { siteConfig } from "@/lib/config/site";

/**
 * /sitemap.xml: public, indexable pages only. Order, tracking, auth and any
 * per-user URLs are deliberately left out (they're noindex too).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const legalUpdated = new Date(siteConfig.legal.lastUpdated);
  const latestPost = posts.map((p) => p.updated).sort().at(-1) ?? landingPagesUpdated;

  return [
    { url: absoluteUrl("/"), lastModified: landingPagesUpdated, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/atm"), lastModified: landingPagesUpdated, changeFrequency: "monthly", priority: 0.9 },
    ...landingPages.filter(isIndexable).map((p) => ({
      url: absoluteUrl(`/${p.slug}`),
      lastModified: landingPagesUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: absoluteUrl("/blog"), lastModified: latestPost, changeFrequency: "weekly", priority: 0.6 },
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updated,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...["/terms", "/privacy", "/refund-policy"].map((path) => ({
      url: absoluteUrl(path),
      lastModified: isNaN(legalUpdated.getTime()) ? undefined : legalUpdated,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
