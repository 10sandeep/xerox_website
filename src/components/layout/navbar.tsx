"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  Navbar as ResizableNavbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";
import { OrderLink } from "@/components/auth/auth-gate";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

/** Primary CTA: pill button with a round arrow badge at the end (Printora's own design). */
function OrderCta({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <OrderLink
      href="/order"
      onClick={onClick}
      className={cn(
        "group relative inline-flex h-11 items-center gap-2.5 rounded-[12px] border-2 border-border bg-main pr-1.5 pl-4 font-heading text-[15px] text-mtext neo-press",
        className,
      )}
    >
      Order Prints
      <span
        className="grid size-7.5 place-items-center rounded-full border-2 border-border bg-bw transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden
      >
        <ChevronRight className="size-4" strokeWidth={3} />
      </span>
    </OrderLink>
  );
}

/** Site navbar built on the Aceternity resizable navbar (shrinks into a pill after 100px of scroll). */
export function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navItems = siteConfig.nav.map((n) => ({ name: n.label, link: n.href }));

  useEffect(() => setIsMobileMenuOpen(false), [pathname]);

  return (
    <ResizableNavbar className="top-0">
      {/* Desktop Navigation */}
      <NavBody>
        <Logo className="relative z-20 mr-4 px-2 py-1" />
        <NavItems items={navItems} />
        <div className="flex items-center gap-4">
          <NavbarButton as={Link} href="/login" variant="secondary">
            Log in
          </NavbarButton>
          <OrderCta />
        </div>
      </NavBody>

      {/* Mobile Navigation */}
      <MobileNav>
        <MobileNavHeader>
          <Logo className="relative z-20 px-2 py-1" />
          <MobileNavToggle isOpen={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        </MobileNavHeader>

        <MobileNavMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)}>
          {navItems.map((item, idx) => (
            <Link
              key={`mobile-link-${idx}`}
              href={item.link}
              onClick={() => setIsMobileMenuOpen(false)}
              className="relative text-neutral-600 dark:text-neutral-300"
            >
              <span className="block">{item.name}</span>
            </Link>
          ))}
          <div className="flex w-full flex-col gap-4">
            <NavbarButton as={Link} href="/login" onClick={() => setIsMobileMenuOpen(false)} variant="primary" className="w-full">
              Log in
            </NavbarButton>
            <OrderCta onClick={() => setIsMobileMenuOpen(false)} className="w-full justify-center" />
          </div>
        </MobileNavMenu>
      </MobileNav>
    </ResizableNavbar>
  );
}
