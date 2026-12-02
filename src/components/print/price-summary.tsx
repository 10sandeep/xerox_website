import { Info } from "lucide-react";
import { Separator } from "@/components/ui/misc";
import type { OrderEstimate } from "@/lib/pricing";
import { cn, formatINR } from "@/lib/utils";

export interface PriceLine {
  label: React.ReactNode;
  value: number | null;
  detail?: React.ReactNode;
}

export function PriceSummary({
  lines,
  total,
  totalLabel = "Estimated total",
  className,
  note = true,
}: {
  lines: PriceLine[];
  total: number;
  totalLabel?: string;
  className?: string;
  note?: boolean;
}) {
  return (
    <div className={cn("grid gap-3", className)}>
      <dl className="grid gap-2.5 text-sm">
        {lines.map((l, i) => (
          <div key={i} className="flex items-start justify-between gap-4">
            <dt className="min-w-0 text-muted-foreground">
              {l.label}
              {l.detail && <span className="block text-xs text-muted-foreground/80">{l.detail}</span>}
            </dt>
            <dd className="shrink-0 font-medium tabular-nums">{l.value == null ? "—" : formatINR(l.value)}</dd>
          </div>
        ))}
      </dl>
      <Separator />
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-semibold">{totalLabel}</span>
        <span className="font-display text-2xl font-bold tabular-nums" aria-live="polite">
          {formatINR(total)}
        </span>
      </div>
      {note && (
        <p className="flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Estimate only. Final pricing depends on the selected printing partner.
        </p>
      )}
    </div>
  );
}

export function orderLines(est: OrderEstimate, itemsLabel = "Printing"): PriceLine[] {
  return [
    { label: itemsLabel, value: est.itemsTotal },
    {
      label: "Delivery",
      value: est.delivery ? est.delivery.fee : null,
      detail: est.delivery
        ? est.delivery.note ?? `~${est.delivery.distanceKm} km from partner`
        : "Calculated at the next step",
    },
    { label: "Platform fee", value: est.platformFee },
  ];
}
