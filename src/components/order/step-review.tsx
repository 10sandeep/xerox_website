"use client";

import { MapPin, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileThumb } from "@/components/upload/file-card";
import { describeOptions } from "@/components/print/print-options-form";
import { getServiceability } from "@/components/map/location-picker";
import { estimateFile } from "@/lib/pricing";
import { useOrder } from "@/lib/store/order-store";
import { formatINR } from "@/lib/utils";
import type { OrderStepKey } from "./order-steps";

export function StepReview({ goTo }: { goTo: (k: OrderStepKey) => void }) {
  const { files, address, location } = useOrder();
  const service = getServiceability(location);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold">Review your order</h1>
        <p className="mt-1 text-muted-foreground">Check everything before choosing how to pay.</p>
      </div>

      <Card>
        <div className="flex items-center justify-between border-b-2 border-border px-5 py-3.5">
          <h2 className="font-sans text-sm font-semibold">
            Items ({files.length})
          </h2>
          <Button variant="ghost" size="sm" onClick={() => goTo("configure")}>
            <Pencil /> Edit
          </Button>
        </div>
        <ul className="divide-y divide-border">
          {files.map((f) => {
            const e = estimateFile(f);
            return (
              <li key={f.id} className="flex items-center gap-3.5 px-5 py-4">
                <FileThumb file={f} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{f.name}</p>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">{describeOptions(f)}</p>
                  {f.options.type === "document" && f.options.pageRange && (
                    <p className="mt-0.5 text-xs text-muted-foreground">Pages: {f.options.pageRange}</p>
                  )}
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatINR(e.total)}</span>
              </li>
            );
          })}
        </ul>
      </Card>

      {address && (
        <Card>
          <div className="flex items-center justify-between border-b-2 border-border px-5 py-3.5">
            <h2 className="font-sans text-sm font-semibold">Delivery address</h2>
            <Button variant="ghost" size="sm" onClick={() => goTo("delivery")}>
              <Pencil /> Edit
            </Button>
          </div>
          <div className="flex gap-3.5 px-5 py-4 text-sm">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-ink">
              <MapPin className="size-4" aria-hidden />
            </span>
            <div className="grid gap-0.5">
              <p className="font-semibold">
                {address.fullName} · +91 {address.phone}
              </p>
              <p className="text-muted-foreground">
                {address.addressLine}
                {address.landmark ? `, ${address.landmark}` : ""} · {address.pincode}
              </p>
              {service && (
                <p className="text-muted-foreground">
                  Fulfilled by the {service.hub.area} partner · ~{service.distanceKm} km
                </p>
              )}
              {address.instructions && <p className="text-muted-foreground">Note: {address.instructions}</p>}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
