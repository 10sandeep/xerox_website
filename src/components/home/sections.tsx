import { OrderLink } from "@/components/auth/auth-gate";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge, Container, SectionHeading } from "@/components/ui/misc";
import { faqs, reasons, services, steps, testimonials } from "@/lib/data/content";
import { siteConfig } from "@/lib/config/site";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="rule-y bg-muted py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="From upload to doorstep in four steps"
          description="No queues at the xerox shop. No pen drives. Just upload and relax."
        />
        <ol className="tilt-grid mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} data-reveal data-tilt className="relative rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl border-2 border-primary-soft-border bg-primary-soft text-ink">
                  <s.icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <span className="font-display text-sm font-bold text-text">0{i + 1}</span>
              </div>
              <h3 className="mt-5 font-sans text-base font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          tilt="right"
          eyebrow="Services"
          title="Everything you print on campus"
          description="From a single page to a hard-bound project report."
        />
        <div className="tilt-grid mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <Link
              key={s.title}
              href={s.href}
              data-reveal
              data-tilt
              className="group flex flex-col rounded-base border-2 border-border bg-bw p-6 neo-press"
            >
              <s.icon className="size-6 text-ink" strokeWidth={1.75} aria-hidden />
              <h3 className="mt-5 font-sans text-base font-semibold">{s.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              <div className="mt-5 flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">{s.from}</span>
                <ArrowRight
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                  aria-hidden
                />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function WhyUs() {
  return (
    <section className="rule-y bg-muted py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <SectionHeading
            align="left"
            eyebrow={`Why ${siteConfig.name}`}
            title="Printing that fits a student's schedule"
            description="We partner with trusted local print shops and handle the rest: upload, payment, and delivery."
          />
          <Button data-reveal className="mt-8" asChild>
            <Link href="/order">
              Start an order <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
          {reasons.map((r) => (
            <div key={r.title} data-reveal className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-border bg-bw text-ink">
                <r.icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <h3 className="font-sans text-[15px] font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Testimonials" title="Loved by students who hate queues" tilt="right" />
        <p className="mt-4 text-center">
          <Badge variant="warning">Placeholder content: replace with real student reviews before launch</Badge>
        </p>
        <div className="tilt-grid mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <figure key={i} data-reveal data-tilt className="flex flex-col rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
              <Quote className="size-5 text-ink" aria-hidden />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t-2 border-border pt-5">
                <span className="grid size-10 place-items-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{t.name}</span>
                  <span className="block text-[13px] text-muted-foreground">{t.detail}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="rule-t bg-muted py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading
          align="left"
          eyebrow="FAQ"
          title="Questions, answered"
          description={
            <>
              Can&apos;t find what you need? Email us at{" "}
              <a className="font-medium text-ink hover:underline" href={`mailto:${siteConfig.contact.email}`}>
                {siteConfig.contact.email}
              </a>
              .
            </>
          }
        />
        <div>
          <Accordion type="single" collapsible className="tilt-grid tilt-soft grid gap-4">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`} data-reveal data-tilt>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div data-reveal="pop" className="flex flex-col items-stretch gap-8 rounded-3xl border-2 border-border bg-primary shadow-shadow px-6 py-12 sm:items-start sm:px-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-heading text-mtext sm:text-5xl">Your next print is two minutes away.</h2>
            <p className="mt-3 text-base font-base text-mtext">Upload now and get it delivered today.</p>
          </div>
          <Button size="lg" variant="outline" asChild>
            <OrderLink href="/order">
              Start Printing <ArrowRight />
            </OrderLink>
          </Button>
        </div>
      </Container>
    </section>
  );
}
