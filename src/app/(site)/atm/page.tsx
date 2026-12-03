import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Monitor,
  Printer,
  Shield,
  Wifi,
  WifiOff,
  Zap,
  Lock,
  Bell,
  RefreshCw,
  Clock,
  Receipt,
  ChevronRight,
  Check,
  Play,
  Smartphone,
} from "lucide-react";
import { RevealText } from "@/components/motion/reveal-text";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Badge, Alert, Container, SectionHeading } from "@/components/ui/misc";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  desktopRelease,
  desktopFeatures,
  systemRequirements,
  desktopFaqs,
  releaseNotes,
  planSpeeds,
  atmPlans,
} from "@/lib/data/desktop";
import {
  HeroDownloadButtons,
  ChecksumCopy,
  AppMockFull,
  FaqAccordion,
  ReleaseNotesAccordion,
} from "./atm-interactive";
import { PrinterSupportSection } from "./printer-support";
import { siteConfig } from "@/lib/config/site";

export const metadata = pageMetadata({
  title: "Printxpress Solution Print ATM for Windows: Auto-Print Desktop App",
  absoluteTitle: true,
  description:
    "Install Printxpress Solution Print ATM on your counter PC. Paid orders print automatically — no downloading files, no WhatsApp, no clicking print. Free download for Windows 10/11.",
  path: "/atm",
});

const featureIcons = [Printer, RefreshCw, WifiOff, Shield, Lock, Monitor, Zap, Bell, Receipt];

const trustPoints = [
  "Free download",
  "Windows 10 / 11",
  "Silent auto-updates",
  "No subscription needed",
];

/* ── ATM Hero floating cards ─────────────────────────────────────────────── */
const card = "rounded-[16px] border-2 border-border bg-bw shadow-shadow";

function AtmFloat({ className, rotate, delay, children }: { className: string; rotate: string; delay: string; children: React.ReactNode }) {
  return (
    <div data-reveal="pop" data-reveal-delay="350" className={`absolute ${className}`} style={{ rotate }}>
      <div className="hero-float" style={{ animationDelay: delay }}>
        {children}
      </div>
    </div>
  );
}

function NewOrderCard() {
  return (
    <AtmFloat className="top-8 left-[2%]" rotate="-7deg" delay="0s">
      <div className={`${card} relative w-56 overflow-hidden p-4`}>
        <BorderBeam lightColor="#88aaee" lightWidth={120} duration={6} borderWidth={2} />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-border bg-success-soft px-2.5 py-0.5 text-xs font-heading text-success">
            <span className="size-1.5 animate-pulse rounded-full bg-success" /> New order
          </span>
          <span className="text-xs text-muted-foreground">just now</span>
        </div>
        <p className="mt-3 font-heading text-sm">ORD-2847 · Riya Sharma</p>
        <p className="mt-0.5 text-xs text-muted-foreground">A4 B&W · 24 pages · double-sided</p>
        <div className="mt-3 flex items-center gap-2">
          <Printer className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
          <span className="text-xs text-muted-foreground">HP LaserJet Pro → auto-printing</span>
        </div>
        <p className="mt-3 text-right font-heading text-base font-bold">₹48</p>
      </div>
    </AtmFloat>
  );
}

function QueueCard() {
  const jobs = [
    { id: "2847", pages: 24, status: "Printing", dot: "bg-warning" },
    { id: "2848", pages: 8, status: "Queued", dot: "bg-muted-foreground" },
    { id: "2849", pages: 60, status: "Queued", dot: "bg-muted-foreground" },
  ];
  return (
    <AtmFloat className="top-6 right-[2%]" rotate="4deg" delay="-2s">
      <div className={`${card} relative w-60 overflow-hidden p-4`}>
        <BorderBeam lightColor="#f59e0b" lightWidth={120} duration={7} borderWidth={2} />
        <div className="flex items-center justify-between">
          <p className="font-heading text-sm">Live Queue</p>
          <span className="rounded-full border-2 border-border bg-main px-2.5 py-0.5 text-xs font-heading text-mtext">Auto-print ON</span>
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {jobs.map((j) => (
            <li key={j.id} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${j.dot}`} />
                <span className="text-muted-foreground">ORD-{j.id}</span>
                <span className="text-muted-foreground/60">· {j.pages}pp</span>
              </span>
              <span className={j.status === "Printing" ? "font-semibold text-warning" : "text-muted-foreground"}>{j.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </AtmFloat>
  );
}

function RevenueCard() {
  return (
    <AtmFloat className="top-[46%] left-[3%]" rotate="-3deg" delay="-4s">
      <div className={`${card} relative w-56 overflow-hidden p-4`}>
        <BorderBeam lightColor="#22c55e" lightWidth={120} duration={8} borderWidth={2} />
        <div className="flex items-center justify-between">
          <p className="font-heading text-sm">Today's earnings</p>
          <span className="rounded-full border-2 border-border bg-success-soft px-2 py-0.5 text-[10px] font-heading text-success">+12% vs yesterday</span>
        </div>
        <p className="mt-3 font-display text-3xl font-bold tabular-nums">₹1,240</p>
        <p className="mt-1 text-xs text-muted-foreground">38 orders · 0 failed jobs</p>
        <div className="mt-3 flex gap-1">
          {[40, 55, 30, 70, 85, 60, 90, 75, 50, 95].map((h, i) => (
            <span key={i} className="flex-1 rounded-sm bg-success-soft" style={{ height: `${h * 0.32}px` }} />
          ))}
        </div>
      </div>
    </AtmFloat>
  );
}

function PrinterStatusCard() {
  const printers = [
    { name: "HP LaserJet Pro", status: "Active", jobs: 3 },
    { name: "Canon iR-2206", status: "Idle", jobs: 0 },
  ];
  return (
    <AtmFloat className="top-[50%] right-[3%]" rotate="3deg" delay="-1s">
      <div className={`${card} relative w-60 overflow-hidden p-4`}>
        <BorderBeam lightColor="#a78bfa" lightWidth={120} duration={9} borderWidth={2} />
        <p className="font-heading text-sm">Connected printers</p>
        <ul className="mt-3 flex flex-col gap-3">
          {printers.map((p) => (
            <li key={p.name} className="flex items-center gap-3">
              <span className={`grid size-8 place-items-center rounded-full border-2 border-border ${p.status === "Active" ? "bg-success-soft" : "bg-muted"}`}>
                <Printer className={`size-4 ${p.status === "Active" ? "text-success" : "text-muted-foreground"}`} strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-xs font-semibold leading-none">{p.name}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {p.status} {p.jobs > 0 ? `· ${p.jobs} jobs` : "· no jobs"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </AtmFloat>
  );
}

function AtmHeroFloats() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none min-[1360px]:block">
      <NewOrderCard />
      <QueueCard />
      <RevenueCard />
      <PrinterStatusCard />
    </div>
  );
}

/* ── Hero ───────────────────────────────────────────────────────────────── */
function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-8 sm:pt-12 min-[1360px]:pt-16">
      {/* Dot-grid texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
        style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "20px 20px" }}
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <AtmHeroFloats />

        {/* Centered headline block */}
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center pt-14 pb-16 text-center sm:pt-20 sm:pb-20 min-[1360px]:min-h-[660px] min-[1360px]:justify-center min-[1360px]:pt-10">
          {/* Pill badge */}
          <p
            data-reveal="pop"
            className="inline-flex items-center gap-2 rounded-full border-2 border-border bg-bw px-3.5 py-1 text-[13px] font-medium text-ink shadow-shadow"
          >
            <span className="size-1.5 rounded-full bg-main ring-2 ring-border" aria-hidden />
            Auto-print desktop app · Free for shop owners
          </p>

          {/* H1 with serif italic accent */}
          <h1
            data-reveal="text"
            className="mt-7 text-[2.1rem] leading-[1.04] font-extrabold tracking-[-0.03em] sm:text-[2.75rem] md:text-6xl lg:text-[4.25rem]"
          >
            <span className="block">
              <RevealText text="Your shop prints" />{" "}
            </span>
            <span className="block">
              <RevealText
                text="by itself."
                offset={2}
                className="font-serif text-[1.08em] font-normal tracking-normal text-ink italic"
              />
            </span>
          </h1>

          <p
            data-reveal
            data-reveal-delay="150"
            className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            Printxpress Solution Print ATM for Windows receives paid orders from the Printxpress Solution server and prints them on the right
            printer — automatically. No downloading files, no WhatsApp, no clicking print.
          </p>

          {/* CTAs */}
          <div data-reveal data-reveal-delay="200" className="mt-9 w-full">
            <HeroDownloadButtons />
          </div>

          {/* Trust points */}
          <ul
            data-reveal
            data-reveal-delay="250"
            className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-[15px] text-muted-foreground"
          >
            {trustPoints.map((p) => (
              <li key={p} className="flex items-center gap-1.5">
                <Check className="size-4 text-success" strokeWidth={3} aria-hidden /> {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Full-width app mock — bleeds to container edge */}
        <div data-reveal="pop" data-reveal-delay="100" className="relative z-10 mx-auto max-w-5xl pb-0">
          <AppMockFull />
        </div>
      </div>
    </section>
  );
}

/* ── How it works ───────────────────────────────────────────────────────── */
function HowItWorksSection() {
  const steps = [
    {
      icon: Download,
      step: "01",
      title: "Install and log in",
      description: "Download the setup file, run it, and sign in with your mobile OTP. Takes about 2 minutes.",
    },
    {
      icon: Printer,
      step: "02",
      title: "Pick your printers and set rules",
      description: "Add your printers and set routing rules: B&W jobs go to your laser, colour jobs to your ink tank.",
    },
    {
      icon: Zap,
      step: "03",
      title: "Leave it running",
      description: "Paid orders print by themselves. The app sits in the system tray and handles everything.",
    },
  ];

  return (
    <section id="atm-how-it-works" className="rule-y bg-muted py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="Set it up once. Print forever."
          description="Three steps and you're done. No technical knowledge needed."
        />
        <ol className="mt-14 grid gap-5 sm:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.step}
              data-reveal
              data-tilt
              className="relative rounded-base border-2 border-border bg-bw p-6 shadow-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl border-2 border-primary-soft-border bg-primary-soft text-ink">
                  <s.icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <span className="font-display text-sm font-bold text-text">{s.step}</span>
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

/* ── Features ───────────────────────────────────────────────────────────── */
function FeaturesSection() {
  return (
    <section id="atm-features" className="py-20 sm:py-24">
      <Container>
        <SectionHeading tilt="right" eyebrow="Features" title="Everything a busy print shop needs" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {desktopFeatures.map((f, i) => {
            const Icon = featureIcons[i] ?? CheckCircle2;
            return (
              <div
                key={f.title}
                data-reveal
                data-tilt
                className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow"
              >
                <span className="grid size-10 place-items-center rounded-xl border-2 border-primary-soft-border bg-primary-soft text-ink">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-4 font-sans text-base font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ── Plan speeds ─────────────────────────────────────────────────────────── */
function PlanSpeedSection() {
  return (
    <section id="atm-plans" className="rule-y bg-muted py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Plans"
          title="Auto-print speed by plan"
          description="Upgrade your Printxpress Solution plan to reduce the delay between a customer paying and the job printing."
        />
        <div className="mt-10 grid gap-4 grid-cols-1 xs:grid-cols-3 sm:grid-cols-3">
          {planSpeeds.map((p) => (
            <div
              key={p.plan}
              data-reveal
              data-tilt
              className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow text-center"
            >
              <div className="mb-3">
                <Badge
                  variant={
                    p.badge === "Popular" ? "default" : p.badge === "Best" ? "success" : "muted"
                  }
                >
                  {p.badge}
                </Badge>
              </div>
              <h3 className="font-heading text-xl font-bold">{p.label}</h3>
              <p className="mt-3 font-display text-3xl font-bold text-ink">{p.delay}</p>
              <p className="mt-1 text-xs text-muted-foreground">from payment to print</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link href="/#pricing" className="font-medium text-ink hover:underline">
            See full plan details and pricing →
          </Link>
        </p>
      </Container>
    </section>
  );
}


/* ── System requirements ─────────────────────────────────────────────────── */
function SystemRequirementsSection() {
  return (
    <section className="rule-y bg-muted py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Requirements" title="System requirements" />
        <div data-reveal className="mt-10 overflow-x-auto rounded-base border-2 border-border bg-bw shadow-shadow">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b-2 border-border bg-main">
                <th className="px-5 py-3.5 text-left font-heading text-mtext">Specification</th>
                <th className="px-5 py-3.5 text-left font-heading text-mtext">Minimum</th>
                <th className="px-5 py-3.5 text-left font-heading text-mtext">Recommended</th>
              </tr>
            </thead>
            <tbody>
              {systemRequirements.map((r, i) => (
                <tr
                  key={r.spec}
                  className={i < systemRequirements.length - 1 ? "border-b-2 border-border" : ""}
                >
                  <td className="px-5 py-3.5 font-semibold">{r.spec}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{r.minimum}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{r.recommended}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}

/* ── Setup steps ─────────────────────────────────────────────────────────── */
function Chip({ label }: { label: string }) {
  return (
    <span className="inline-block rounded-base border-2 border-border bg-muted px-3 py-1 text-xs font-medium text-text">
      {label}
    </span>
  );
}

function ChipRow({ chips }: { chips: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      {chips.map((c, i) => (
        <span key={c} className="flex items-center gap-1.5">
          <Chip label={c} />
          {i < chips.length - 1 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />}
        </span>
      ))}
    </div>
  );
}

function SetupStepsSection() {
  const steps = [ // eslint-disable-line
    {
      num: "1",
      icon: Smartphone,
      title: "Install the Printxpress Solution Business app and create your free account",
      description: "On your phone. Use your shop's mobile number and verify with the OTP.",
      extra: (
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href="#" // PLACEHOLDER: Google Play URL
            className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-bw px-4 py-2 text-xs font-semibold shadow-shadow neo-press"
          >
            ▶ Google Play
          </a>
          <a
            href="#" // PLACEHOLDER: App Store URL
            className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-bw px-4 py-2 text-xs font-semibold shadow-shadow neo-press"
          >
             App Store
          </a>
        </div>
      ),
    },
    {
      num: "2",
      icon: Monitor,
      title: "Install the Printxpress Solution Print ATM desktop app",
      description: "On your shop computer (Windows 10 or 11).",
      extra: (
        <div className="mt-3">
          <a
            href={desktopRelease.downloadUrl}
            download
            className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-warning-soft px-5 py-2.5 text-sm font-heading font-bold shadow-shadow neo-press"
          >
            <Download className="size-4" aria-hidden /> Download for Windows
          </a>
        </div>
      ),
    },
    {
      num: "3",
      icon: Lock,
      title: "Set your password on the login page",
      description: (
        <>
          Open the desktop app, choose <strong>Owner</strong>, enter the same mobile number and tap{" "}
          <strong>Forgot or Set Password?</strong> Enter the SMS code and choose a password.
        </>
      ),
      extra: <ChipRow chips={["Owner", "Forgot or Set Password?", "SMS code", "Continue as Owner"]} />,
    },
    {
      num: "4",
      icon: Printer,
      title: "Open Settings and set up your printers",
      description: "Pick your printers, then print the QR sticker and put it on your counter.",
      extra: <ChipRow chips={["Settings", "Print & Xerox Station", "Generate QR Standee & Stickers"]} />,
    },
  ];

  return (
    <section id="atm-setup" className="py-20 sm:py-24">
      <Container>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p data-reveal="pop" className="inline-block rounded-base border-2 border-border bg-main px-3 py-1 text-sm font-heading text-mtext shadow-shadow -rotate-[1.5deg]">
            Setup guide
          </p>
          <h2 data-reveal className="mt-5 inline-block rounded-base border-2 border-border bg-bw px-6 py-3 text-4xl font-heading font-bold leading-tight shadow-shadow rotate-[1.5deg] sm:text-5xl">
            Set up Printxpress Solution in 4 easy steps
          </h2>
          <p data-reveal className="mt-6 text-base leading-relaxed text-muted-foreground">
            No new hardware. About 10 minutes. You can do it yourself.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14 lg:items-start">
          {/* Steps */}
          <div>
            <ol className="relative space-y-0">
              {steps.map((s, i) => (
                <li key={s.num} data-reveal className="relative flex gap-5 pb-8 last:pb-0">
                  {/* Vertical connector line */}
                  {i < steps.length - 1 && (
                    <div className="absolute left-5 top-10 bottom-0 w-0.5 -translate-x-1/2 bg-border" aria-hidden />
                  )}
                  {/* Number circle */}
                  <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 border-border bg-warning-soft font-heading text-sm font-bold text-text shadow-shadow">
                    {s.num}
                  </span>
                  <div className="pt-1 min-w-0">
                    <h3 className="font-sans text-base font-bold leading-snug">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                    {s.extra}
                  </div>
                </li>
              ))}
            </ol>

            {/* SmartScreen note */}
            <div data-reveal className="mt-8 rounded-base border-2 border-border bg-warning-soft p-5 shadow-shadow">
              <h3 className="font-heading text-sm font-bold">Windows showed a blue warning?</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Click <strong>"More info"</strong>, confirm the publisher reads{" "}
                <strong>"{desktopRelease.publisherName}"</strong>, then click <strong>"Run anyway"</strong>.
              </p>
              <p className="mt-3 text-sm font-medium">SHA-256 checksum:</p>
              <div className="mt-1.5">
                <ChecksumCopy sha256={desktopRelease.sha256} />
              </div>
            </div>

            {/* Success banner */}
            <div data-reveal className="mt-6 flex items-start gap-3 rounded-base border-2 border-border bg-success-soft px-5 py-4 shadow-shadow">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
              <p className="text-sm leading-relaxed">
                <strong>That's it. Your Print ATM is live.</strong>{" "}
                <span className="text-muted-foreground">
                  Customers scan the QR, pay and their prints come out automatically.
                </span>
              </p>
            </div>
          </div>

          {/* Video + help */}
          <div className="sticky top-24 flex flex-col gap-5">
            {/* Video placeholder */}
            <div data-reveal className="overflow-hidden rounded-base border-2 border-border shadow-shadow">
              {/* PLACEHOLDER: replace src with real YouTube embed URL */}
              <div className="relative aspect-[9/16] max-h-[480px] w-full bg-[#0f0f0f] flex flex-col items-center justify-center">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="grid size-16 place-items-center rounded-full border-2 border-white/30 bg-red-600 shadow-shadow">
                    <Play className="size-7 fill-white text-white" aria-hidden />
                  </div>
                  <div className="text-center px-6">
                    <p className="font-heading text-base font-bold text-white">How to create an account</p>
                    <p className="mt-1 text-xs text-white/60">Printxpress Solution Business · Setup guide</p>
                  </div>
                </div>
              </div>
              <a
                href="#" // PLACEHOLDER: YouTube video URL
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border-t-2 border-border bg-bw px-4 py-3 text-sm font-semibold text-ink hover:bg-muted transition-colors"
              >
                <Play className="size-4 fill-red-600 text-red-600" aria-hidden /> Watch the setup video
              </a>
            </div>

            {/* Help card */}
            <div data-reveal className="rounded-base border-2 border-border bg-bw p-5 shadow-shadow">
              <h3 className="font-heading text-sm font-bold">Need help?</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Call or WhatsApp our support team and we'll walk you through it.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Button variant="outline" size="sm" asChild>
                  <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}>
                    Call {siteConfig.contact.phone}
                  </a>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href={`https://wa.me/${siteConfig.contact.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp us
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ── Payments ────────────────────────────────────────────────────────────── */
function PaymentsSection() {
  return (
    <section className="rule-y bg-muted py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Payments" title="How an order counts as paid" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div data-reveal data-tilt className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border-2 border-primary-soft-border bg-primary-soft text-ink">
                <Zap className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="font-sans text-base font-semibold">Payment gateway</h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              When a customer pays through the Printxpress Solution payment gateway (Razorpay, UPI collect, etc.), payment is
              confirmed automatically. The order lands in your queue immediately — no action needed from you.
            </p>
          </div>
          <div data-reveal data-tilt className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border-2 border-primary-soft-border bg-primary-soft text-ink">
                <Receipt className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="font-sans text-base font-semibold">Direct UPI to your shop</h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              If a customer pays directly to your shop's UPI ID, you must tap <strong>Approve</strong> in the app
              after confirming the payment on your phone. The order does not print until you approve it — we cannot
              verify direct UPI payments automatically.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ── Privacy ─────────────────────────────────────────────────────────────── */
function PrivacySection() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading tilt="right" eyebrow="Privacy" title="Your customers' files are safe" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Lock,
              title: "Encrypted transfer",
              text: "Files are downloaded from the Printxpress Solution server to your PC over an encrypted HTTPS connection.",
            },
            {
              icon: Shield,
              title: "Not saved to your folders",
              text: "Files are never saved to Downloads, the Desktop, or any folder you can browse. They go directly to the print queue.",
            },
            {
              icon: Clock,
              title: "Deleted quickly",
              text: "The file is deleted from your PC right after printing. It is deleted from the Printxpress Solution server within 2 hours of a completed order.",
            },
          ].map((item) => (
            <div
              key={item.title}
              data-reveal
              data-tilt
              className="rounded-base border-2 border-border bg-bw p-6 shadow-shadow"
            >
              <item.icon className="size-6 text-ink" strokeWidth={1.75} aria-hidden />
              <h3 className="mt-4 font-sans text-base font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
        <p data-reveal className="mt-8 text-center text-sm text-muted-foreground">
          Read the full{" "}
          <Link href="/privacy" className="font-medium text-ink hover:underline">
            Privacy Policy
          </Link>{" "}
          to understand how we handle data.
        </p>
        <div data-reveal className="mt-4">
          <Alert variant="info" title="Note on the Windows print spooler">
            Windows temporarily writes print jobs to disk through the system&apos;s own print spooler — this is
            standard Windows behaviour. The spooler clears the file once printing is complete.
          </Alert>
        </div>
      </Container>
    </section>
  );
}

/* ── Coming soon ─────────────────────────────────────────────────────────── */
function ComingSoonSection() {
  const items = [
    "Cashier / POS and GST invoices",
    "Tablet PIN mode for counter self-service",
    "Photo studio and ID photo templates",
    "Desktop tools for binding and lamination jobs",
  ];

  return (
    <section className="rule-y bg-muted py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Coming later"
          title="What's on the roadmap"
          description="These features are planned but not released yet. No dates yet — we'll announce when they're ready."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item}
              data-reveal
              className="flex items-center gap-3 rounded-base border-2 border-border bg-bw px-5 py-4 text-sm font-medium shadow-shadow"
            >
              <ChevronRight className="size-4 shrink-0 text-ink" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ── Release notes ───────────────────────────────────────────────────────── */
function ReleaseNotesSection() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading tilt="right" eyebrow="Release notes" title="What's changed" />
        <div className="mx-auto mt-10 max-w-2xl">
          <ReleaseNotesAccordion notes={releaseNotes} />
        </div>
      </Container>
    </section>
  );
}

/* ── Pricing ─────────────────────────────────────────────────────────────── */
function PricingSection() {
  return (
    <section id="pricing" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          tilt="right"
          eyebrow="Plans & Pricing"
          title="Simple, high-ROI plans"
          description="Pay for what you need. Zero lock-in contracts. Upgrade, switch, or cancel anytime."
        />

        {/* Limited-time banner */}
        <div data-reveal className="mt-8 mx-auto max-w-2xl rounded-base border-2 border-border bg-warning-soft px-5 py-3 text-center text-sm font-semibold text-text shadow-shadow">
          LIMITED-TIME OFFER · 1st Year Free on Starter · Join by 31 Dec 2026
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-4 sm:grid-cols-2">
          {atmPlans.map((plan) => (
            <div
              key={plan.id}
              data-reveal
              className={`relative flex flex-col rounded-base border-2 border-border shadow-shadow overflow-hidden ${
                plan.highlight ? "bg-main" : "bg-bw"
              }`}
            >
              {/* Offer banner */}
              {plan.offerBanner && (
                <div className={`px-4 py-2 text-center text-xs font-heading font-bold border-b-2 border-border ${plan.highlight ? "bg-[#111] text-white" : "bg-muted text-text"}`}>
                  {plan.offerBanner}
                </div>
              )}

              <div className="flex flex-col flex-1 p-5">
                {/* Badge + name */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className={`font-heading text-base font-bold leading-tight ${plan.highlight ? "text-mtext" : "text-text"}`}>
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <Badge variant={plan.badgeVariant ?? "muted"}>{plan.badge}</Badge>
                  )}
                </div>

                {/* Price */}
                <div className="mt-4">
                  <p className={`flex items-baseline gap-1 ${plan.highlight ? "text-mtext" : "text-text"}`}>
                    <span className="font-display text-4xl font-bold">{plan.price}</span>
                    <span className={`text-sm ${plan.highlight ? "text-mtext/70" : "text-muted-foreground"}`}>
                      {plan.priceNote}
                    </span>
                  </p>
                  {plan.priceSubNote && (
                    <p className={`mt-1 text-xs ${plan.highlight ? "text-mtext/70" : "text-muted-foreground"}`}>
                      {plan.priceSubNote}
                    </p>
                  )}
                </div>

                {/* Features */}
                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map((f, i) => (
                    <li key={i} className={`flex items-start gap-2 text-xs leading-relaxed ${f.muted ? "opacity-40 line-through" : ""} ${plan.highlight ? "text-mtext" : "text-muted-foreground"}`}>
                      <CheckCircle2
                        className={`mt-0.5 size-3.5 shrink-0 ${f.muted ? "text-muted-foreground" : plan.highlight ? "text-mtext" : "text-success"}`}
                        strokeWidth={2}
                        aria-hidden
                      />
                      {f.text}
                    </li>
                  ))}
                </ul>

                {/* Needs note */}
                {plan.needsNote && (
                  <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground italic">
                    {plan.needsNote}
                  </p>
                )}

                {/* CTA */}
                <div className="mt-6">
                  <Button
                    variant={plan.highlight ? "outline" : "default"}
                    className="w-full"
                    asChild
                  >
                    <a href="#">{plan.cta}</a>
                  </Button>
                  {plan.ctaNote && (
                    <p className="mt-2 text-center text-[11px] text-muted-foreground leading-relaxed">
                      {plan.ctaNote}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p data-reveal className="mt-6 text-center text-sm text-muted-foreground">
          All plans include the Windows Desktop Spooler · +18% GST on paid plans ·{" "}
          <a href="/terms" className="font-medium text-ink hover:underline">Terms apply</a>
        </p>
      </Container>
    </section>
  );
}

/* ── FAQ ─────────────────────────────────────────────────────────────────── */
function FaqSection() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: desktopFaqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section id="faq" className="rule-y bg-muted py-20 sm:py-24">
      <JsonLd data={faqJsonLd} />
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading
          align="left"
          eyebrow="FAQ"
          title="Questions, answered"
          description={
            <>
              Still stuck? Call or WhatsApp{" "}
              <a
                className="font-medium text-ink hover:underline"
                href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
              >
                {siteConfig.contact.phone}
              </a>
              .
            </>
          }
        />
        <FaqAccordion faqs={desktopFaqs} />
      </Container>
    </section>
  );
}

/* ── Final CTA ───────────────────────────────────────────────────────────── */
function CtaSection() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div
          data-reveal="pop"
          className="flex flex-col items-start gap-8 rounded-3xl border-2 border-border bg-primary px-6 py-12 shadow-shadow sm:px-12 md:flex-row md:items-center md:justify-between"
        >
          <div className="max-w-xl">
            <h2 className="text-3xl font-heading text-mtext sm:text-5xl">Ready to auto-print?</h2>
            <p className="mt-3 text-base font-base text-mtext">
              Download Printxpress Solution Print ATM and your first paid order prints itself.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3">
            <Button size="lg" variant="outline" asChild>
              <a href={desktopRelease.downloadUrl} download>
                <Download className="size-5" aria-hidden /> Download for Windows
              </a>
            </Button>
            <div className="flex flex-col gap-1 text-center">
              <p className="text-xs text-mtext/70">Need help installing?</p>
              <div className="flex justify-center gap-3 text-xs">
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                  className="font-medium text-mtext underline underline-offset-2"
                >
                  Call {siteConfig.contact.phone}
                </a>
                <span className="text-mtext/50">or</span>
                <a
                  href={`https://wa.me/${siteConfig.contact.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-mtext underline underline-offset-2"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ── JSON-LD ─────────────────────────────────────────────────────────────── */
const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Printxpress Solution Print ATM",
  operatingSystem: "Windows 10, Windows 11",
  applicationCategory: "BusinessApplication",
  softwareVersion: desktopRelease.version,
  downloadUrl: desktopRelease.downloadUrl,
  ...(desktopRelease.fileSizeMB > 0 && { fileSize: `${desktopRelease.fileSizeMB} MB` }),
  offers: planSpeeds.map((p) => ({
    "@type": "Offer",
    name: p.plan,
    description: `Auto-print delay: ${p.delay}`,
  })),
};

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function AtmPage() {
  return (
    <>
      <JsonLd data={softwareJsonLd} />
      <HeroSection />
      <HowItWorksSection />
      <FeaturesSection />
      <PlanSpeedSection />
      <PrinterSupportSection />
      <SystemRequirementsSection />
      <SetupStepsSection />
      <PaymentsSection />
      <PrivacySection />
      <ComingSoonSection />
      <ReleaseNotesSection />
      <PricingSection />
      <FaqSection />
      <CtaSection />
    </>
  );
}
