import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

export const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${siteConfig.name}: online document printing and delivery` };

/**
 * Per-page metadata: title, description, canonical, Open Graph and X card.
 * `path` is relative ("/pdf-printing"); metadataBase in the root layout makes it absolute.
 */
export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
  absoluteTitle = false,
  article,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** Use the title as-is instead of "<title> · Printora". */
  absoluteTitle?: boolean;
  article?: { publishedTime: string; modifiedTime: string; section?: string };
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${siteConfig.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    ...(noindex && { robots: { index: false, follow: true, googleBot: { index: false, follow: true } } }),
    openGraph: {
      type: article ? "article" : "website",
      url: path,
      siteName: siteConfig.name,
      locale: "en_IN",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
      ...(article && {
        publishedTime: article.publishedTime,
        modifiedTime: article.modifiedTime,
        section: article.section,
        authors: [`${siteConfig.name} team`],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** Private, per-user or transactional pages: never indexed, links still followed. */
export function privatePageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  };
}
