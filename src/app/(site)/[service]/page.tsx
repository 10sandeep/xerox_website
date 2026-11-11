import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { ServiceLanding } from "@/components/seo/service-landing";
import { getLandingPage, isIndexable, landingPages } from "@/lib/seo/landing-pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph, serviceSchema } from "@/lib/seo/schema";

// Unknown slugs fall through to notFound() below (a real 404). Note: `dynamicParams = false`
// would be the natural choice, but in Next 15.5 it makes unknown URLs in this route
// group fail with a 500 instead of rendering the 404 page.

export function generateStaticParams() {
  return landingPages.map((p) => ({ service: p.slug }));
}

type Props = { params: Promise<{ service: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getLandingPage((await params).service);
  if (!page) return {};
  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/${page.slug}`,
    noindex: !isIndexable(page),
  });
}

export default async function ServicePage({ params }: Props) {
  const page = getLandingPage((await params).service);
  if (!page) notFound();
  const path = `/${page.slug}`;

  return (
    <>
      <JsonLd
        data={graph(
          serviceSchema({ name: page.serviceName, serviceType: page.serviceType, description: page.metaDescription, path, city: page.city }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: page.eyebrow, path },
          ]),
        )}
      />
      <ServiceLanding page={page} />
    </>
  );
}
