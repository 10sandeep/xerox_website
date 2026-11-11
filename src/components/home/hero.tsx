import { OrderLink } from "@/components/auth/auth-gate";
import Link from "next/link";
import { ArrowRight, Clock, ReceiptIndianRupee, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/misc";
import { HeroVisual } from "./hero-visual";
import { RevealText } from "@/components/motion/reveal-text";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Container className="grid items-center gap-12 pt-12 pb-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pt-20 lg:pb-16">
        <div className="max-w-xl">
          <p data-reveal="pop" className="inline-flex items-center gap-2 rounded-full border-2 border-primary-soft-border bg-primary-soft px-3 py-1 text-[13px] font-medium text-ink">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            Online document printing &amp; delivery
          </p>
          <h1 data-reveal="text" className="mt-6 text-[2.6rem] leading-[1.08] font-extrabold sm:text-5xl lg:text-[3.6rem]">
            <RevealText text="Print anything." className="block" />
            <RevealText text="Get it delivered." className="block text-ink" offset={2} />
          </h1>
          <p data-reveal data-reveal-delay="150" className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Upload your documents, choose your printing preferences, and get high-quality prints delivered right to your
            doorstep.
          </p>
          <div data-reveal data-reveal-delay="200" className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <OrderLink href="#quick-order">
                Start Printing <ArrowRight />
              </OrderLink>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#how-it-works">How It Works</Link>
            </Button>
          </div>
          <ul className="mt-10 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3 sm:gap-4">
            {[
              { Icon: ReceiptIndianRupee, text: "From ₹2 per page" },
              { Icon: Clock, text: "Same-day delivery" },
              { Icon: ShieldCheck, text: "Files auto-deleted" },
            ].map(({ Icon, text }) => (
              <li key={text} data-reveal data-reveal-delay="250" className="flex items-center gap-2">
                <Icon className="size-4 text-ink" aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>
        <HeroVisual />
      </Container>
    </section>
  );
}
