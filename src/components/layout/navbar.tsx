"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Menu, X } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { OrderLink } from "@/components/auth/auth-gate";

/** Primary CTA: pill button with a round arrow badge at the end. */
function OrderCta({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <OrderLink
      href="/order"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-[12px] border-2 border-border bg-main font-heading text-mtext neo-press",
        compact ? "h-10 pr-1 pl-3 text-sm" : "h-11 pr-1.5 pl-4 text-[15px]",
        className,
      )}
    >
      {compact ? "Order" : "Order Prints"}
      <span
        className={cn(
          "grid place-items-center rounded-full border-2 border-border bg-bw transition-transform duration-200 group-hover:translate-x-0.5",
          compact ? "size-7" : "size-7.5",
        )}
        aria-hidden
      >
        <ChevronRight className="size-4" strokeWidth={3} />
      </span>
    </OrderLink>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // On the homepage, highlight whichever section is in view ("" = top / Home).
  const [section, setSection] = useState("");
  const lockUntil = useRef(0); // ignore the scroll spy while a clicked link smooth-scrolls
  useEffect(() => {
    if (pathname !== "/") return;
    const ids = siteConfig.nav.map((n) => n.href.split("#")[1]).filter(Boolean) as string[];
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (Date.now() < lockUntil.current) return;
        const line = window.innerHeight * 0.35;
        let current = "";
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) current = id;
        }
        setSection(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const isActive = (href: string) => {
    const [path, hash] = href.split("#");
    if (hash) return pathname === "/" && section === hash;
    if (href === "/") return pathname === "/" && section === "";
    return pathname.startsWith(path);
  };

  const onNavClick = (href: string) => {
    const hash = href.split("#")[1];
    if (pathname !== "/") return;
    setSection(hash ?? "");
    lockUntil.current = Date.now() + 1000;
  };

  return (
    <header className={cn("sticky top-0 z-50 px-3 transition-[padding] duration-300 sm:px-4", scrolled ? "pt-2" : "pt-3 sm:pt-4")}>
      <div ref={barRef} className="relative mx-auto max-w-6xl">
        {/* Floating bar */}
        <div className="grid h-16 grid-cols-[1fr_auto] items-center gap-4 rounded-[18px] border-2 border-border bg-bw/85 px-3 shadow-shadow backdrop-blur-md supports-[backdrop-filter]:bg-bw/75 sm:px-4 lg:grid-cols-[1fr_auto_1fr]">
          <Logo />

          {/* Centered links */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onNavClick(item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-main/25 hover:text-text",
                  isActive(item.href) && "bg-main/25 text-text",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <Link
              href="/login"
              className="hidden rounded-full px-3 py-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-text lg:inline-flex"
            >
              Log in
            </Link>
            <OrderCta className="hidden sm:inline-flex" />
            <OrderCta compact className="sm:hidden" />
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 cursor-pointer place-items-center rounded-[12px] border-2 border-border bg-bw lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown card */}
        {open && (
          <div
            id="mobile-nav"
            className="absolute inset-x-0 top-[calc(100%+10px)] rounded-[18px] border-2 border-border bg-bw p-3 shadow-shadow lg:hidden"
          >
            <nav aria-label="Mobile" className="grid gap-1">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    onNavClick(item.href);
                    setOpen(false);
                  }}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-[12px] px-3.5 py-3 text-base font-medium hover:bg-main/25",
                    isActive(item.href) && "bg-main/25",
                  )}
                >
                  {item.label}
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t-2 border-border pt-3">
              <Link
                href="/login"
                className="grid h-11 place-items-center rounded-[12px] border-2 border-border bg-bw text-sm font-heading neo-press"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="grid h-11 place-items-center rounded-[12px] border-2 border-border bg-primary-soft text-sm font-heading neo-press"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
