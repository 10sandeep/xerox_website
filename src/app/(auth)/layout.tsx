import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { RevealText } from "@/components/motion/reveal-text";

const points = [
  "Upload PDFs, Word files, slides and photos",
  "See the exact estimate before you order",
  "Track every order from print to doorstep",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Back to site
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center py-10">
          <div data-reveal className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden border-l-2 border-border bg-main lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "22px 22px" }}
          aria-hidden
        />
        <div className="relative max-w-md">
          <p data-reveal="text" className="font-display text-4xl leading-tight font-heading text-mtext">
            <RevealText text="Your documents. Printed & delivered." />
          </p>
          <ul className="mt-10 grid gap-4">
            {points.map((p) => (
              <li key={p} data-reveal="right" className="flex items-center gap-3 text-[15px] font-base text-mtext">
                <CheckCircle2 className="size-5 shrink-0 text-mtext" aria-hidden /> {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
