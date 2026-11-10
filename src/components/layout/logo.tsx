import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" rx="5" fill="#88aaee" stroke="#000" strokeWidth="2" />
      {/* sheet with folded corner + arrow, suggesting print & deliver */}
      <path d="M10 8h8.5L23 12.5V24a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#fff" />
      <path d="M18.5 8v3.5a1 1 0 0 0 1 1H23" fill="#DBEAFE" />
      <path d="M12.5 17.5h5.2m0 0-2-2m2 2-2 2" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M12.5 21.5h7" stroke="#BFDBFE" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label={`${siteConfig.name} home`}>
      <LogoMark />
      <span className="font-display text-lg font-bold tracking-tight text-foreground">{siteConfig.name}</span>
    </Link>
  );
}
