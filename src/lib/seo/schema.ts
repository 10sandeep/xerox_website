/**
 * JSON-LD builders (schema.org). Only facts that exist in the project are
 * emitted: no ratings, reviews, prices or addresses, because the rate card,
 * contact details and coverage are still placeholders/sample data.
 *
 * LocalBusiness is intentionally NOT emitted: it needs a real, verifiable
 * business address. Add it here once the registered address in
 * lib/config/site.ts is real (see docs/SEO.md).
 */
import { siteConfig } from "@/lib/config/site";
import { absoluteUrl, isRealValue, serviceArea } from "./config";

type Thing = Record<string, unknown>;

const ORG_ID = absoluteUrl("/#organization");
const SITE_ID = absoluteUrl("/#website");

export function organizationSchema(): Thing {
  const sameAs = Object.values(siteConfig.social).filter((u) => isRealValue(u) && u.startsWith("http"));
  const email = siteConfig.contact.email;
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: absoluteUrl("/apple-icon"), width: 180, height: 180 },
    description: siteConfig.description,
    ...(sameAs.length > 0 && { sameAs }),
    ...(isRealValue(email) && {
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email, availableLanguage: ["en", "hi", "or"] },
    }),
  };
}

export function websiteSchema(): Thing {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    name: siteConfig.name,
    url: absoluteUrl("/"),
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
  };
}

export function serviceSchema(s: { name: string; serviceType: string; description: string; path: string; city?: string }): Thing {
  const areaServed = serviceArea.confirmed
    ? s.city
      ? { "@type": "City", name: s.city, containedInPlace: { "@type": "State", name: serviceArea.region } }
      : { "@type": "State", name: serviceArea.region }
    : undefined;
  return {
    "@type": "Service",
    "@id": absoluteUrl(`${s.path}#service`),
    name: s.name,
    serviceType: s.serviceType,
    description: s.description,
    url: absoluteUrl(s.path),
    provider: { "@id": ORG_ID },
    ...(areaServed && { areaServed }),
    availableChannel: { "@type": "ServiceChannel", serviceUrl: absoluteUrl("/order") },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): Thing {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function articleSchema(a: {
  title: string;
  description: string;
  path: string;
  published: string;
  updated: string;
  section: string;
}): Thing {
  return {
    "@type": "Article",
    "@id": absoluteUrl(`${a.path}#article`),
    headline: a.title,
    description: a.description,
    url: absoluteUrl(a.path),
    mainEntityOfPage: absoluteUrl(a.path),
    datePublished: a.published,
    dateModified: a.updated,
    articleSection: a.section,
    inLanguage: "en-IN",
    image: absoluteUrl("/opengraph-image"),
    author: { "@type": "Organization", name: `${siteConfig.name} team`, url: absoluteUrl("/") },
    publisher: { "@id": ORG_ID },
  };
}

/** Wraps nodes in one @graph document. */
export const graph = (...nodes: Thing[]) => ({ "@context": "https://schema.org", "@graph": nodes });
