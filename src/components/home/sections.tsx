import { OrderLink } from "@/components/auth/auth-gate";
import Link from "next/link";
import { ArrowRight, Quote, Store, QrCode, BarChart3, Headphones } from "lucide-react";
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

export function PartnersBand() {
  const perks = [
    {
      icon: QrCode,
      title: "Your own QR code",
      description: "Get a branded QR poster to place at your counter. Every scan goes straight to your admin panel.",
    },
    {
      icon: BarChart3,
      title: "Real-time dashboard",
      description: "Track orders, revenue, and status updates — all in one place, updated instantly.",
    },
    {
      icon: Store,
      title: "Zero setup cost",
      description: "Register for free. No hardware, no monthly fee. We handle the platform so you focus on printing.",
    },
    {
      icon: Headphones,
      title: "Dedicated support",
      description: "Our team onboards you personally and stays available for any help you need.",
    },
  ];

  return (
    <section id="partners" className="rule-y bg-muted py-20 sm:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20 lg:items-center">
          {/* Left copy */}
          <div>
            <span className="inline-block rounded-full border-2 border-green-300 bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-green-700 dark:bg-green-900/30 dark:text-green-400">
              For Shop Owners
            </span>
            <h2 className="mt-4 font-heading text-4xl leading-tight sm:text-5xl">
              Grow your xerox shop with Bloomstack
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Partner with us and bring your print shop online. Students and customers scan your QR, upload their files, and you receive orders directly — no calls, no confusion.
            </p>
            <ul className="mt-6 grid gap-3 text-sm text-muted-foreground">
              {["No revenue cut on the first ₹10,000 of orders", "Approval within 24 hours", "Full order management from your phone"].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <span className="size-5 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                    <svg className="size-3 text-white" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/admin?tab=register">
                  Register as Partner <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/admin">Partner Login</Link>
              </Button>
            </div>
          </div>

          {/* Right perks grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {perks.map((p) => (
              <div
                key={p.title}
                data-reveal
                className="rounded-base border-2 border-border bg-bw p-5 shadow-shadow"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl border-2 border-green-200 bg-green-50 text-green-600 dark:bg-green-900/20">
                  <p.icon className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 font-sans text-sm font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              </div>
            ))}
          </div>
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
