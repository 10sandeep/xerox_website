"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Two-panel auth layout. On large screens the form sits on the RIGHT for
 * log in and on the LEFT for sign up; the blue panel takes the other half.
 * The layout persists between the two routes, so switching slides the form
 * and the panel past each other.
 */
export function AuthShell({ form, panel }: { form: React.ReactNode; panel: React.ReactNode }) {
  const isLogin = !usePathname().startsWith("/signup");
  const ease = "transition-[translate] duration-700 ease-[cubic-bezier(0.65,0,0.25,1)] motion-reduce:transition-none";

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div className={cn("relative z-10 flex min-h-dvh flex-col bg-bg px-4 py-6 sm:px-8 lg:w-1/2", ease, isLogin && "lg:translate-x-full")}>
        {form}
      </div>
      <aside
        className={cn(
          "absolute inset-y-0 left-0 hidden w-1/2 overflow-hidden border-x-2 border-border bg-main lg:flex lg:flex-col lg:justify-center lg:px-16",
          ease,
          !isLogin && "translate-x-full",
        )}
      >
        {panel}
      </aside>
    </div>
  );
}
