"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  label: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  disabledReason?: string;
}

/**
 * Accessible radio group rendered as segmented buttons / option cards.
 * Built on native radio inputs so keyboard arrows and forms work for free.
 */
export function ChoiceGroup<T extends string>({
  name,
  value,
  onChange,
  options,
  columns = 2,
  size = "md",
  ariaLabel,
  className,
}: {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: Choice<T>[];
  columns?: 2 | 3 | 4;
  size?: "sm" | "md";
  ariaLabel: string;
  className?: string;
}) {
  const cols = { 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" }[columns];
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn("grid gap-2", cols, className)}>
      {options.map((o) => {
        const checked = o.value === value;
        const id = `${name}-${o.value}`;
        return (
          <label
            key={o.value}
            htmlFor={id}
            title={o.disabled ? o.disabledReason : undefined}
            className={cn(
              "relative flex cursor-pointer items-center gap-2.5 rounded-base border-2 text-left transition-[transform,box-shadow,background-color] duration-100",
              size === "sm" ? "px-3 py-2" : "px-3.5 py-2.5",
              checked ? "border-border bg-main text-mtext translate-x-(--box-shadow-x) translate-y-(--box-shadow-y)" : "border-border bg-bw shadow-shadow hover:bg-primary-soft",
              o.disabled && "cursor-not-allowed opacity-50 hover:border-border",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
            )}
          >
            <input
              id={id}
              type="radio"
              name={name}
              value={o.value}
              checked={checked}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.icon && <span className={cn("shrink-0", checked ? "text-mtext" : "text-muted-foreground")}>{o.icon}</span>}
            <span className="min-w-0">
              <span className={cn("block text-sm font-medium", checked && "font-heading text-mtext")}>{o.label}</span>
              {(o.description || (o.disabled && o.disabledReason)) && (
                <span className="block truncate text-xs text-muted-foreground">
                  {o.disabled && o.disabledReason ? o.disabledReason : o.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </div>
  );
}
