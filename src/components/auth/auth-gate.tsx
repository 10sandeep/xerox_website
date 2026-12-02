"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps } from "react";
import { LogIn, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authService } from "@/lib/services/auth";

/**
 * "Log in to order" prompt. Order entry points (Order Prints, Start Printing)
 * use <OrderLink>, which shows this dialog instead of navigating when the
 * visitor isn't signed in.
 *
 * While sign-in isn't connected (demo mode) the dialog also offers
 * "Continue as guest", remembered for the browser session, so the order flow
 * stays usable.
 */

const GUEST_KEY = "printora-guest";

type Gate = { requireAuth: (href: string) => boolean };
const AuthGateContext = createContext<Gate | null>(null);

function canProceed() {
  if (authService.isSignedIn()) return true;
  try {
    return sessionStorage.getItem(GUEST_KEY) === "1";
  } catch {
    return false;
  }
}

export function AuthGateProvider({ children }: { children: React.ReactNode }) {
  const [next, setNext] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  /** Returns true if navigation may continue; otherwise opens the dialog. */
  const requireAuth = useCallback((href: string) => {
    if (canProceed()) return true;
    setNext(href);
    return false;
  }, []);

  useEffect(() => setNext(null), [pathname]);

  const continueAsGuest = () => {
    try {
      sessionStorage.setItem(GUEST_KEY, "1");
    } catch {}
    const href = next ?? "/order";
    setNext(null);
    if (href.startsWith("#")) {
      // Same-page anchor targets (none today, kept for future in-page links).
      requestAnimationFrame(() => document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" }));
      history.replaceState(null, "", href);
    } else {
      router.push(href);
    }
  };

  return (
    <AuthGateContext.Provider value={{ requireAuth }}>
      {children}
      {next && <AuthDialog next={next} onClose={() => setNext(null)} onGuest={continueAsGuest} />}
    </AuthGateContext.Provider>
  );
}

function AuthDialog({ next, onClose, onGuest }: { next: string; onClose: () => void; onGuest: () => void }) {
  const firstRef = useRef<HTMLAnchorElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const q = `?next=${encodeURIComponent(next)}`;

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    firstRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Keep Tab inside the dialog.
      if (e.key === "Tab" && boxRef.current) {
        const items = boxRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4">
      <div className="absolute inset-0 bg-overlay/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-gate-title"
        aria-describedby="auth-gate-desc"
        className="relative w-full max-w-md rounded-[18px] border-2 border-border bg-bw p-6 shadow-shadow sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-base border-2 border-transparent hover:border-border"
        >
          <X className="size-5" />
        </button>

        <div className="grid size-12 place-items-center rounded-base border-2 border-border bg-main">
          <LogIn className="size-5 text-mtext" aria-hidden />
        </div>
        <h2 id="auth-gate-title" className="mt-4 text-2xl">
          Log in to start printing
        </h2>
        <p id="auth-gate-desc" className="mt-2 text-sm text-muted-foreground">
          Sign in or create a free account to place your order and track it to your door.
        </p>

        <div className="mt-6 grid gap-3">
          <Button asChild size="lg">
            <Link ref={firstRef} href={`/login${q}`}>
              <LogIn /> Log in
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/signup${q}`}>
              <UserPlus /> Sign up
            </Link>
          </Button>
        </div>

        {!authService.isConfigured && (
          <p className="mt-5 border-t-2 border-border pt-4 text-center text-sm text-muted-foreground">
            Sign-in isn&apos;t connected yet (demo).{" "}
            <button type="button" onClick={onGuest} className="cursor-pointer font-semibold text-ink hover:underline">
              Continue as guest
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

/** Returns the gate so non-Link elements (buttons, dropzones) can call requireAuth. */
export function useAuthGate() {
  return useContext(AuthGateContext);
}

/** A Link that asks the visitor to log in / sign up before continuing. */
export function OrderLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const gate = useContext(AuthGateContext);
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || !gate) return;
        if (!gate.requireAuth(href)) e.preventDefault();
      }}
      {...props}
    />
  );
}
