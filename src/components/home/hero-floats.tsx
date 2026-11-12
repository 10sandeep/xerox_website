import { CheckCheck, FileImage, FileText, Package, Presentation, Printer, Truck } from "lucide-react";
import { estimateOptions, rateCard } from "@/lib/pricing";
import { cn, formatINR } from "@/lib/utils";

/**
 * Decorative cards floating around the hero headline (1360px and wider, where they clear the headline).
 * Purely illustrative, hidden from assistive tech. Prices in the estimate
 * card are computed from the real rate card so they never go stale.
 *
 * Each card: outer element = position + tilt + scroll reveal;
 * inner element = gentle float animation (kept separate so the two
 * don't fight over the same CSS property).
 */
export function HeroFloats() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none min-[1360px]:block">
      <StickyNote />
      <OrderCard />
      <EstimateCard />
      <FormatsCard />
    </div>
  );
}

function Float({ className, rotate, delay, children }: { className: string; rotate: string; delay: string; children: React.ReactNode }) {
  return (
    <div data-reveal="pop" data-reveal-delay="350" className={cn("absolute", className)} style={{ rotate }}>
      <div className="hero-float" style={{ animationDelay: delay }}>
        {children}
      </div>
    </div>
  );
}

const card = "rounded-[16px] border-2 border-border bg-bw shadow-shadow";

function StickyNote() {
  return (
    <Float className="top-8 left-[2%]" rotate="-7deg" delay="0s">
      <div className="relative w-52">
        {/* push pin */}
        <span className="absolute -top-3 left-1/2 z-10 size-6 -translate-x-1/2 rounded-full border-2 border-border bg-[#ef5a5a] shadow-[2px_2px_0_0_#000]" />
        <div className="rounded-[6px] border-2 border-border bg-[#fde68a] p-5 pt-7 shadow-shadow">
          <p className="font-serif text-[1.35rem] leading-snug italic">Lab record due at 10 AM. Print it tonight.</p>
        </div>
        <span className="absolute -bottom-5 -left-5 grid size-14 rotate-[8deg] place-items-center rounded-[14px] border-2 border-border bg-main shadow-shadow">
          <CheckCheck className="size-7 text-mtext" strokeWidth={2.5} />
        </span>
      </div>
    </Float>
  );
}

function OrderCard() {
  const stages = [
    { Icon: CheckCheck, done: true },
    { Icon: Printer, done: true },
    { Icon: Package, done: false },
    { Icon: Truck, done: false },
  ];
  return (
    <Float className="top-6 right-[2%]" rotate="4deg" delay="-2s">
      <div className={cn(card, "w-60 p-4")}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-border bg-warning-soft px-2.5 py-0.5 text-xs font-heading">
            <span className="size-1.5 animate-pulse rounded-full bg-warning" /> Printing
          </span>
          <span className="text-xs text-muted-foreground">Example order</span>
        </div>
        <p className="mt-3 font-heading">Project report · 48 pages</p>
        <p className="text-sm text-muted-foreground">B&amp;W · double-sided · spiral</p>
        <div className="mt-4 flex items-center">
          {stages.map(({ Icon, done }, i) => (
            <div key={i} className="flex flex-1 items-center last:flex-none">
              <span className={cn("grid size-8 place-items-center rounded-full border-2 border-border", done ? "bg-main" : "bg-muted")}>
                <Icon className="size-4" strokeWidth={2.25} />
              </span>
              {i < stages.length - 1 && <span className={cn("h-0.5 flex-1", done && stages[i + 1].done ? "bg-border" : "bg-border/25")} />}
            </div>
          ))}
        </div>
      </div>
    </Float>
  );
}

function EstimateCard() {
  const pages = 20;
  const est = estimateOptions(pages, {
    type: "document",
    colorMode: "bw",
    sides: "single",
    paperSize: "A4",
    copies: 1,
    pageRange: "",
    binding: "spiral",
  });
  const rows = [
    { label: `B&W A4 × ${pages} pages`, value: est.printCost },
    { label: "Spiral binding", value: est.bindingCost },
    { label: "Delivery", value: rateCard.delivery.baseFee },
    { label: "Platform fee", value: rateCard.platformFee },
  ];
  const total = rows.reduce((s, r) => s + r.value, 0);
  return (
    <Float className="top-[46%] left-[3%]" rotate="-3deg" delay="-4s">
      <div className={cn(card, "w-60 p-4")}>
        <div className="flex items-center justify-between">
          <p className="font-heading">Your estimate</p>
          <span className="rounded-full border-2 border-border bg-success-soft px-2.5 py-0.5 text-xs font-heading">Before you pay</span>
        </div>
        <dl className="mt-4 grid gap-2 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{r.label}</dt>
              <dd className="font-medium tabular-nums">{formatINR(r.value)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex items-baseline justify-between border-t-2 border-dashed border-border pt-3">
          <span className="font-heading">Total</span>
          <span className="font-display text-2xl font-bold tabular-nums">{formatINR(total)}</span>
        </div>
      </div>
    </Float>
  );
}

function FormatsCard() {
  const files = [
    { Icon: FileText, label: "PDF", tone: "bg-[#ef5a5a]" },
    { Icon: FileText, label: "Word", tone: "bg-[#4d6fc4]" },
    { Icon: Presentation, label: "PPT", tone: "bg-[#f59e42]" },
    { Icon: FileImage, label: "Photos", tone: "bg-[#3fae6a]" },
  ];
  return (
    <Float className="top-[50%] right-[3%]" rotate="3deg" delay="-1s">
      <div className={cn(card, "w-60 p-4")}>
        <p className="font-heading">Upload any file</p>
        <div className="mt-4 grid grid-cols-4 gap-2.5">
          {files.map(({ Icon, label, tone }) => (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <span className="relative grid h-14 w-11 place-items-center overflow-hidden rounded-[6px] border-2 border-border bg-bw">
                <Icon className="size-5 text-text" strokeWidth={1.75} />
                <span className={cn("absolute inset-x-0 bottom-0 h-2 border-t-2 border-border", tone)} />
              </span>
              <span className="text-xs font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </Float>
  );
}
