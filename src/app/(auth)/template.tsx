"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * A template (unlike a layout) remounts on every navigation, so switching
 * between "Log in" and "Sign up" replays the entrance: sign-up slides in from
 * the right, log-in from the left. The first page load is left to the
 * layout's scroll reveal, so it doesn't animate twice.
 */
let lastPath: string | null = null;

export default function AuthTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Decided once per mount; `lastPath` is only written in an effect so
  // React's double render in dev sees the same value both times.
  const [switched] = useState(() => lastPath !== null && lastPath !== pathname);
  useEffect(() => {
    lastPath = pathname;
  }, [pathname]);

  const dir = pathname.startsWith("/signup") ? "auth-swap-right" : "auth-swap-left";
  return <div className={switched ? dir : undefined}>{children}</div>;
}
