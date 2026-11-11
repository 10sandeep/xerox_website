import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/misc";
import { posts } from "@/lib/seo/blog";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

export const metadata = pageMetadata({
  title: "Printing Guides & Tips for Students",
  description:
    "Practical guides to printing PDFs, assignments, project reports, notes and photos: formatting, binding, colour choices and saving money.",
  path: "/blog",
});

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function BlogIndex() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]))} />
      <section className="pt-8 pb-20 sm:pt-12 sm:pb-24">
        <Container>
          <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]} />
          <div className="mt-8 max-w-3xl">
            <p
              data-reveal="pop"
              className="inline-block -rotate-[2deg] rounded-base border-2 border-border bg-main px-3 py-1 text-sm font-heading text-mtext shadow-shadow"
            >
              Printing guides
            </p>
            <h1 data-reveal className="mt-6 text-4xl leading-[1.08] font-extrabold sm:text-5xl">
              Printing guides and tips
            </h1>
            <p data-reveal className="mt-5 text-lg leading-relaxed text-muted-foreground">
              How to prepare, print and bind your documents: assignments, project reports, notes, PDFs and photos.
            </p>
          </div>

          <ul className="tilt-grid tilt-soft mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug} data-reveal data-tilt>
                <article className="h-full">
                  <Link
                    href={`/blog/${p.slug}`}
                    className="group flex h-full flex-col rounded-base border-2 border-border bg-bw p-6 neo-press"
                  >
                    <p className="text-xs font-heading tracking-wide text-ink uppercase">{p.category}</p>
                    <h2 className="mt-3 font-sans text-lg leading-snug font-bold">{p.title}</h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                    <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
                      <span>
                        <time dateTime={p.updated}>{dateFmt.format(new Date(p.updated))}</time> · {p.readMinutes} min read
                      </span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
