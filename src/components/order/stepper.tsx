"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORDER_STEPS, stepIndex, type OrderStepKey } from "./order-steps";

export function Stepper({
  current,
  maxReachable,
  onSelect,
}: {
  current: OrderStepKey;
  maxReachable: number;
  onSelect: (k: OrderStepKey) => void;
}) {
  const idx = stepIndex(current);
  const locked = current === "confirmed";
  return (
    <nav aria-label="Order progress">
      {/* Mobile: compact bar */}
      <div className="sm:hidden">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold">{ORDER_STEPS[idx].label}</span>
          <span className="text-muted-foreground">
            Step {idx + 1} of {ORDER_STEPS.length}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-6 gap-1.5">
          {ORDER_STEPS.map((s, i) => (
            <span key={s.key} className={cn("h-1 rounded-full", i <= idx ? "bg-primary" : "bg-border")} />
          ))}
        </div>
      </div>

      {/* Desktop: labelled steps */}
      <ol className="hidden items-center sm:flex">
        {ORDER_STEPS.map((s, i) => {
          const done = i < idx;
          const active = i === idx;
          const clickable = !locked && i <= maxReachable && i !== idx && s.key !== "confirmed";
          return (
            <li key={s.key} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onSelect(s.key)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "group flex items-center gap-2.5 rounded-lg py-1 pr-2 text-sm",
                  clickable ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold transition-colors",
                    done && "border-border bg-primary text-primary-foreground",
                    active && "border-border bg-bw text-ink ring-4 ring-primary-soft",
                    !done && !active && "border-border bg-bw text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "font-medium whitespace-nowrap",
                    active ? "text-foreground" : "text-muted-foreground",
                    clickable && "group-hover:text-foreground",
                  )}
                >
                  {s.label}
                </span>
              </button>
              {i < ORDER_STEPS.length - 1 && (
                <span className={cn("mx-2 h-px flex-1", i < idx ? "bg-primary" : "bg-border")} aria-hidden />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
