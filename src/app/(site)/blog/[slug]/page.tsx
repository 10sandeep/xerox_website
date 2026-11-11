import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { OrderLink } from "@/components/auth/auth-gate";
import { ArticleBody } from "@/components/seo/article-body";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/misc";
import { siteConfig } from "@/lib/config/site";
import { getPost, posts } from "@/lib/seo/blog";
import { getLandingPage } from "@/lib/seo/landing-pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { articleSchema, breadcrumbSchema, graph } from "@/lib/seo/schema";

// Unknown slugs fall through to notFound() below (a real 404). Note: `dynamicParams = false`
// would be the natural choice, but in Next 15.5 it makes unknown URLs in this route
// group fail with a 500 instead of rendering the 404 page.

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.metaTitle ?? post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    article: { publishedTime: post.published, modifiedTime: post.updated, section: post.category },
  });
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const path = `/blog/${post.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path },
  ];
  const services = post.related.map(getLandingPage).filter((p) => p !== undefined);
  // Topically related guides first, then the rest, three in total.
  const others = posts.filter((p) => p.slug !== post.slug);
  const more = [
    ...others.filter((p) => p.related.some((r) => post.related.includes(r))),
    ...others.filter((p) => !p.related.some((r) => post.related.includes(r))),
  ].slice(0, 3);

  return (
    <>
      <JsonLd
        data={graph(
          articleSchema({ title: post.title, description: post.description, path, published: post.published, updated: post.updated, section: post.category }),
          breadcrumbSchema(crumbs),
        )}
      />
      <article className="pt-8 pb-16 sm:pt-12 sm:pb-20">
        <Container className="max-w-3xl">
          <Breadcrumbs items={crumbs} />
          <header className="mt-8">
            <p className="text-sm font-heading tracking-wide text-ink uppercase">{post.category}</p>
            <h1 className="mt-3 text-4xl leading-[1.1] font-extrabold sm:text-5xl">{post.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{post.description}</p>
            <p className="mt-5 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
              <span>By the {siteConfig.name} team</span>·
              <span>
                {post.updated !== post.published ? "Updated " : "Published "}
                <time dateTime={post.updated}>{dateFmt.format(new Date(post.updated))}</time>
              </span>
              ·<span>{post.readMinutes} min read</span>
            </p>
          </header>
          <div className="mt-10 border-t-2 border-border pt-8">
            <ArticleBody blocks={post.body} />
          </div>

          <aside className="mt-12 rounded-base border-2 border-border bg-primary p-6 shadow-shadow sm:p-8">
            <h2 className="text-2xl text-mtext">Ready to print?</h2>
            <p className="mt-2 text-mtext">Upload your file, choose your settings and see the exact price before you order.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="outline" asChild>
                <OrderLink href="/order">
                  Order prints <ArrowRight />
                </OrderLink>
              </Button>
              {services.map((s) => (
                <Button key={s.slug} variant="outline" asChild>
                  <Link href={`/${s.slug}`}>{s.eyebrow}</Link>
                </Button>
              ))}
            </div>
          </aside>

          {more.length > 0 && (
            <nav aria-labelledby="more-guides" className="mt-12">
              <h2 id="more-guides" className="text-2xl">
                More printing guides
              </h2>
              <ul className="mt-5 grid gap-3">
                {more.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/blog/${p.slug}`}
                      className="group flex items-center justify-between gap-3 rounded-base border-2 border-border bg-bw p-4 font-heading neo-press"
                    >
                      {p.title}
                      <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </Container>
      </article>
    </>
  );
}
