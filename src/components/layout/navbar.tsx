"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, LogOut, User } from "lucide-react";
import { motion } from "motion/react";
import {
  Navbar as ResizableNavbar,
  NavBody,
  MobileNav,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";
import { OrderLink } from "@/components/auth/auth-gate";
import { siteConfig } from "@/lib/config/site";
import { authService, type UserProfile } from "@/lib/services/auth";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

type NavChild = { label: string; href: string; desc: string };
type NavItem =
  | { label: string; href: string }
  | { label: string; href: string; children: NavChild[] };

/** Primary CTA pill */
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

/** Dropdown for items with children */
function DropdownItem({ item }: { item: NavItem & { children: NavChild[] } }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href={item.href}
        className="relative flex items-center gap-1 px-2.5 py-2 text-sm font-bold text-neutral-700 hover:text-neutral-900 dark:text-neutral-300"
      >
        {item.label}
        <ChevronDown
          className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
          aria-hidden
        />
      </Link>

      {/* Panel */}
      <div
        className={cn(
          "absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2 transition-all duration-150",
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        <div className="w-56 overflow-hidden rounded-base border-2 border-border bg-bw shadow-shadow">
          {item.children.map((child, i) => (
            <Link
              key={child.href}
              href={child.href}
              className={cn(
                "flex flex-col px-4 py-3 transition-colors hover:bg-muted",
                i < item.children.length - 1 && "border-b-2 border-border",
              )}
            >
              <span className="text-sm font-semibold text-text">{child.label}</span>
              <span className="mt-0.5 text-xs text-muted-foreground">{child.desc}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/** All desktop nav links in one single centred row */
function DesktopNavItems() {
  const [hovered, setHovered] = useState<number | null>(null);
  const items = siteConfig.nav as unknown as NavItem[];

  return (
    <div
      className="absolute inset-0 hidden flex-row items-center justify-center lg:flex"
      onMouseLeave={() => setHovered(null)}
    >
      {items.map((item, idx) => {
        if ("children" in item) {
          return <DropdownItem key={idx} item={item} />;
        }
        return (
          <a
            key={idx}
            href={item.href}
            onMouseEnter={() => setHovered(idx)}
            className="relative px-2.5 py-2 text-sm font-bold text-neutral-700 hover:text-neutral-900 dark:text-neutral-300"
          >
            {hovered === idx && (
              <motion.div
                layoutId="hovered"
                className="absolute inset-0 h-full w-full rounded-full bg-gray-100 dark:bg-neutral-800"
              />
            )}
            <span className="relative z-20">{item.label}</span>
          </a>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileAtmOpen, setMobileAtmOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const items = siteConfig.nav as unknown as NavItem[];

  const handleSignOut = async () => {
    await authService.signOut();
    router.push("/");
  };

  useEffect(() => setIsMobileMenuOpen(false), [pathname]);

  useEffect(() => {
    const update = () => setUser(authService.getUser());
    update();
    window.addEventListener("auth-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("auth-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return (
    <ResizableNavbar className="top-0">
      {/* Desktop */}
      <NavBody>
        <Logo className="relative z-20 mr-4 px-2 py-1" />
        <DesktopNavItems />
        <div className="relative z-20 flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border-2 border-border bg-bw px-3 py-1.5 text-sm font-medium">
                <User className="size-4 text-primary" />
                <span className="max-w-[72px] truncate">
                  {(user.fullName || user.email.split("@")[0]).split(" ")[0]}
                </span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="grid size-9 cursor-pointer place-items-center rounded-full border-2 border-transparent text-muted-foreground hover:border-border hover:bg-bw hover:text-text"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <NavbarButton as={Link} href="/login" variant="secondary">
              Log in
            </NavbarButton>
          )}
          <OrderCta />
        </div>
      </NavBody>

      {/* Mobile */}
      <MobileNav>
        <MobileNavHeader>
          <Logo className="relative z-20 px-2 py-1" />
          <MobileNavToggle
            isOpen={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />
        </MobileNavHeader>

        <MobileNavMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)}>
          {items.map((item, idx) => {
            if ("children" in item) {
              return (
                <div key={idx} className="w-full">
                  <button
                    onClick={() => setMobileAtmOpen(!mobileAtmOpen)}
                    className="flex w-full items-center justify-between text-neutral-600 dark:text-neutral-300"
                  >
                    <span className="font-semibold">{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-200",
                        mobileAtmOpen && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                  {mobileAtmOpen && (
                    <div className="mt-2 ml-3 flex flex-col gap-3 border-l-2 border-border pl-4">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex flex-col"
                        >
                          <span className="text-sm font-semibold text-text">{child.label}</span>
                          <span className="text-xs text-muted-foreground">{child.desc}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link
                key={idx}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="relative text-neutral-600 dark:text-neutral-300"
              >
                <span className="block">{item.label}</span>
              </Link>
            );
          })}
          <div className="flex w-full flex-col gap-4">
            {user ? (
              <div className="flex items-center justify-between rounded-[12px] border-2 border-border bg-muted/40 p-3">
                <div className="flex items-center gap-2 truncate">
                  <User className="size-4 shrink-0 text-primary" />
                  <span className="truncate text-sm font-medium">{user.fullName || user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-destructive hover:bg-destructive-soft"
                >
                  <LogOut className="size-3.5" /> Sign out
                </button>
              </div>
            ) : (
              <NavbarButton
                as={Link}
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full"
              >
                Log in
              </NavbarButton>
            )}
            <OrderCta onClick={() => setIsMobileMenuOpen(false)} className="w-full justify-center" />
          </div>
        </MobileNavMenu>
      </MobileNav>
    </ResizableNavbar>
  );
}
