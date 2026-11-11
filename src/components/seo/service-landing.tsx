import Link from "next/link";
import { ArrowRight, Check, ChevronDown, ChevronRight, FileText, Image as ImageIcon } from "lucide-react";
import { OrderLink } from "@/components/auth/auth-gate";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/misc";
import { uploadLimits } from "@/lib/config/site";
import { steps } from "@/lib/data/content";
import { rateCard } from "@/lib/pricing";
import { getLandingPage, type LandingPage } from "@/lib/seo/landing-pages";
import { Breadcrumbs } from "./breadcrumbs";

const DOC_FORMATS = ["PDF", "DOC", "DOCX", "PPT", "PPTX", "JPG", "PNG"];
const IMG_FORMATS = ["JPG", "PNG"];

/** Shared layout for the service landing pages. Content lives in lib/seo/landing-pages.ts. */
export function ServiceLanding({ page }: { page: LandingPage }) {
  const related = page.related.map(getLandingPage).filter(Boolean) as LandingPage[];
  const images = page.formats === "images";

  return (
    <>
      {/* Intro */}
      <section className="pt-8 pb-16 sm:pt-12 sm:pb-20">
        <Container>
          <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: page.eyebrow, path: `/${page.slug}` }]} />
          <div className="mt-8 max-w-3xl">
            <p
              data-reveal="pop"
              className="inline-block -rotate-[2deg] rounded-base border-2 border-border bg-main px-3 py-1 text-sm font-heading text-mtext shadow-shadow"
            >
              {page.eyebrow}
            </p>
            <h1 data-reveal className="mt-6 text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-[3.4rem]">
              {page.h1}
            </h1>
            <p data-reveal className="mt-6 text-lg leading-relaxed text-muted-foreground">
              {page.intro}
            </p>
            <div data-reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <OrderLink href="/order">
                  Upload &amp; order prints <ArrowRight />
                </OrderLink>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#pricing">See pricing</a>
              </Button>
            </div>
          </div>

          <h2 className="sr-only">{page.serviceName}: benefits</h2>
          <ul className="tilt-grid mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {page.benefits.map((b) => (
              <li key={b.title} data-reveal data-tilt className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
                <Check className="size-5 text-ink" strokeWidth={2.5} aria-hidden />
                <h3 className="mt-4 font-sans text-base font-semibold">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Page-specific content */}
      <section className="rule-y bg-muted py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-2">
          {page.sections.map((s) => (
            <div key={s.heading} data-reveal>
              <h2 className="text-2xl sm:text-3xl">{s.heading}</h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-4 leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-5 grid gap-3">
                  {s.list.map((li) => (
                    <li key={li} className="flex gap-3 leading-relaxed">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-base border-2 border-border bg-main">
                        <Check className="size-3 text-mtext" strokeWidth={3} aria-hidden />
                      </span>
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Container>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="How it works" title="Four steps to your prints" />
          <ol className="tilt-grid mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(page.steps ?? steps.map((s) => s.description)).map((text, i) => (
              <li key={i} data-reveal data-tilt className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
                <span className="grid size-9 place-items-center rounded-base border-2 border-border bg-main font-heading text-mtext">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-sans text-base font-semibold">{steps[i]?.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Pricing + formats */}
      <section id="pricing" className="rule-y bg-muted py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 data-reveal className="text-2xl sm:text-3xl">
              Pricing
            </h2>
            <p data-reveal className="mt-2 text-muted-foreground">
              Pay per page. The exact total, including delivery and a {`₹${rateCard.platformFee}`} platform fee, is shown
              before you place your order.
            </p>
            <dl className="tilt-grid tilt-soft mt-6 grid gap-4 sm:grid-cols-2">
              {page.pricing.map((p) => (
                <div key={p.label} data-reveal data-tilt className="rounded-base border-2 border-border bg-bw p-5 shadow-shadow">
                  <dt className="text-sm font-medium text-muted-foreground">{p.label}</dt>
                  <dd className="mt-2 font-display text-2xl font-bold">{p.value}</dd>
                  {p.note && <dd className="mt-1 text-sm text-muted-foreground">{p.note}</dd>}
                </div>
              ))}
            </dl>
          </div>
          <div data-reveal className="self-start rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
            <h2 className="flex items-center gap-2 font-sans text-lg font-semibold">
              {images ? <ImageIcon className="size-5 text-ink" aria-hidden /> : <FileText className="size-5 text-ink" aria-hidden />}
              Supported file formats
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="File formats">
              {(images ? IMG_FORMATS : DOC_FORMATS).map((f) => (
                <li key={f} className="rounded-base border-2 border-border bg-muted px-2.5 py-1 text-sm font-heading">
                  {f}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {images
                ? `Photos up to ${uploadLimits.maxImageBytes / 1024 / 1024} MB each.`
                : `Documents up to ${uploadLimits.maxDocumentBytes / 1024 / 1024} MB, photos up to ${uploadLimits.maxImageBytes / 1024 / 1024} MB, ${uploadLimits.maxFilesPerOrder} files per order. PDF gives the most accurate layout.`}{" "}
              Files are deleted after delivery. See our{" "}
              <Link href="/privacy" className="font-medium text-ink hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>

      {/* FAQ: native <details> so answers are in the HTML even when collapsed */}
      <section className="py-16 sm:py-20">
        <Container className="max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <div className="tilt-grid tilt-soft mt-12 grid gap-4">
            {page.faqs.map((f) => (
              <details key={f.q} data-reveal data-tilt className="group rounded-base border-2 border-border bg-bw shadow-shadow">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-main px-5 py-4 font-heading text-mtext [&::-webkit-details-marker]:hidden">
                  <h3 className="font-sans text-base font-bold">{f.q}</h3>
                  <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="border-t-2 border-border px-5 py-4 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            More answers on the{" "}
            <Link href="/#faq" className="font-medium text-ink hover:underline">
              main FAQ
            </Link>{" "}
            and in our{" "}
            <Link href="/blog" className="font-medium text-ink hover:underline">
              printing guides
            </Link>
            .
          </p>
        </Container>
      </section>

      {/* Related services */}
      <section className="rule-t bg-muted py-16 sm:py-20">
        <Container>
          <h2 data-reveal className="text-2xl sm:text-3xl">
            Related printing services
          </h2>
          <ul className="tilt-grid mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <li key={p.slug} data-reveal data-tilt>
                <Link
                  href={`/${p.slug}`}
                  className="group flex h-full items-center justify-between gap-3 rounded-base border-2 border-border bg-bw p-5 font-heading neo-press"
                >
                  {p.eyebrow}
                  <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20">
        <Container>
          <div
            data-reveal="pop"
            className="flex flex-col items-start gap-6 rounded-3xl border-2 border-border bg-primary px-6 py-10 shadow-shadow sm:px-12 md:flex-row md:items-center md:justify-between"
          >
            <div className="max-w-xl">
              <h2 className="text-3xl font-heading text-mtext sm:text-4xl">Ready to print?</h2>
              <p className="mt-2 text-mtext">Upload your file and see the exact price in seconds.</p>
            </div>
            <Button size="lg" variant="outline" asChild>
              <OrderLink href="/order">
                Start printing <ArrowRight />
              </OrderLink>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
