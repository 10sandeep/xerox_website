import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { OrderLink } from "@/components/auth/auth-gate";
import { RevealText } from "@/components/motion/reveal-text";
import { HeroFloats } from "./hero-floats";

const points = ["No minimum order", "See the price first", "Pay on delivery", "Files deleted after delivery"];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-8 sm:pt-12 min-[1360px]:pt-16">
      {/* Dotted paper texture, fading out towards the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
        style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "20px 20px" }}
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <HeroFloats />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center pt-14 pb-16 text-center sm:pt-20 sm:pb-20 min-[1360px]:min-h-[660px] min-[1360px]:justify-center min-[1360px]:pt-10">
          <p
            data-reveal="pop"
            className="inline-flex items-center gap-2 rounded-full border-2 border-border bg-bw px-3.5 py-1 text-[13px] font-medium text-ink shadow-shadow"
          >
            <span className="size-1.5 rounded-full bg-main ring-2 ring-border" aria-hidden />
            Online document printing &amp; delivery
          </p>

          <h1 data-reveal="text" className="mt-7 text-[2.25rem] leading-[1.02] font-extrabold tracking-[-0.03em] sm:text-[2.9rem] md:text-6xl lg:text-[4.25rem]">
            <span className="block">
              <RevealText text="Your documents," />{" "}
              <RevealText text="printed." offset={2} className="font-serif text-[1.08em] font-normal tracking-normal text-ink italic" />
            </span>
            <RevealText text="Delivered to you." offset={3} className="block text-muted-foreground/80" />
          </h1>

          <p data-reveal data-reveal-delay="150" className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Upload a PDF, Word file, slides or photos, choose how you want them printed, and get them delivered to your
            hostel, college or home.
          </p>

          <div data-reveal data-reveal-delay="200" className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <OrderLink
              href="/order"
              className="group inline-flex h-14 items-center gap-4 rounded-full border-2 border-border bg-[#111] pr-2 pl-7 font-heading text-[17px] text-white neo-press"
            >
              Start Printing
              <span className="grid size-10 place-items-center rounded-full border-2 border-border bg-main text-mtext transition-transform duration-200 group-hover:rotate-45">
                <ArrowUpRight className="size-5" strokeWidth={2.5} aria-hidden />
              </span>
            </OrderLink>
            <a
              href="#how-it-works"
              className="group inline-flex h-14 items-center gap-3 rounded-full border-2 border-border bg-bw pr-6 pl-2 font-heading text-[17px] neo-press"
            >
              <span className="grid size-10 place-items-center rounded-full border-2 border-border bg-muted transition-transform duration-200 group-hover:translate-y-0.5">
                <ArrowDown className="size-4" strokeWidth={2.5} aria-hidden />
              </span>
              See how it works
            </a>
          </div>

          <ul data-reveal data-reveal-delay="250" className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-[15px] text-muted-foreground">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-1.5">
                <Check className="size-4 text-success" strokeWidth={3} aria-hidden /> {p}
              </li>
            ))}
          </ul>
          <p data-reveal data-reveal-delay="300" className="mt-4 flex items-center gap-2 text-[15px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-ink" aria-hidden />
            For students, colleges and offices
          </p>
        </div>
      </div>
    </section>
  );
}
