import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { RevealText } from "@/components/motion/reveal-text";

/* Badge ------------------------------------------------------------------ */
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-base border-2 border-border px-2 py-0.5 text-xs font-heading whitespace-nowrap text-text",
  {
    variants: {
      variant: {
        default: "bg-main text-mtext",
        outline: "bg-bw",
        muted: "bg-muted",
        success: "bg-success-soft",
        warning: "bg-warning-soft",
        destructive: "bg-destructive-soft",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/* Alert ------------------------------------------------------------------ */
const alertStyles = {
  info: { cls: "bg-primary-soft", Icon: Info },
  warning: { cls: "bg-warning-soft", Icon: TriangleAlert },
  error: { cls: "bg-destructive-soft", Icon: AlertCircle },
  success: { cls: "bg-success-soft", Icon: CheckCircle2 },
} as const;

export function Alert({
  variant = "info",
  title,
  children,
  className,
}: {
  variant?: keyof typeof alertStyles;
  title?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const { cls, Icon } = alertStyles[variant];
  return (
    <div role={variant === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-base border-2 border-border p-3.5 text-sm text-text shadow-shadow", cls, className)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="grid gap-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}

/* Progress ---------------------------------------------------------------- */
export function Progress({ value, className, label }: { value: number; className?: string; label?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      aria-label={label}
      className={cn("h-3 w-full overflow-hidden rounded-base border-2 border-border bg-bw", className)}
    >
      <div className="h-full border-r-2 border-border bg-main transition-[width] duration-200" style={{ width: `${value}%` }} />
    </div>
  );
}

/* Separator ---------------------------------------------------------------- */
export function Separator({ className }: { className?: string }) {
  return <div role="separator" className={cn("h-0.5 w-full bg-border", className)} />;
}

/* Section heading -------------------------------------------------------- */
/**
 * Section title set on a tilted neobrutalist tile, with the eyebrow as a
 * sticker tilted the other way. `tilt` alternates between sections so the
 * page has a rhythm. The tile straightens out of the reveal, then "lands"
 * at its angle (see `[data-tilt]` in globals.css).
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tilt = "left",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  tilt?: "left" | "right";
  className?: string;
}) {
  const left = tilt === "left";
  const tile = cn(
    "inline-block rounded-base border-2 border-border bg-bw px-4 py-2 shadow-shadow sm:px-6 sm:py-3",
    "text-4xl leading-[1.08] font-heading tracking-tight sm:text-5xl",
    // centred headings span the page; left ones sit in narrower side columns
    align === "center" ? "lg:text-6xl" : "lg:text-[3.4rem]",
    left ? "-rotate-[1.5deg]" : "rotate-[1.5deg]",
  );
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <div className="mb-5">
          <p
            data-reveal="pop"
            data-tilt
            className={cn(
              "inline-block rounded-base border-2 border-border bg-main px-3 py-1 text-sm font-heading text-mtext shadow-shadow",
              left ? "rotate-[3deg]" : "-rotate-[3deg]",
            )}
          >
            {eyebrow}
          </p>
        </div>
      )}
      {typeof title === "string" ? (
        <h2 data-reveal="text" data-tilt className={tile}>
          <RevealText text={title} />
        </h2>
      ) : (
        <h2 data-reveal data-tilt className={tile}>
          {title}
        </h2>
      )}
      {description && (
        <p data-reveal className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}

/* Container --------------------------------------------------------------- */
export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}
