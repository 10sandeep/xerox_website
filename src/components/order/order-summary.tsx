"use client";

import { Card } from "@/components/ui/card";
import { PriceSummary, orderLines } from "@/components/print/price-summary";
import { FileThumb } from "@/components/upload/file-card";
import { getServiceability } from "@/components/map/location-picker";
import { estimateFile, estimateOrder } from "@/lib/pricing";
import { useOrder } from "@/lib/store/order-store";
import { formatINR } from "@/lib/utils";

export function useOrderEstimate() {
  const { files, location } = useOrder();
  const service = getServiceability(location);
  return estimateOrder(files, service ? service.distanceKm : null);
}

export function OrderSummary({ children }: { children?: React.ReactNode }) {
  const { files } = useOrder();
  const est = useOrderEstimate();
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-sans text-sm font-semibold">Order summary</h2>
      {files.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No files yet.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {files.map((f) => {
            const e = estimateFile(f);
            return (
              <li key={f.id} className="flex items-center gap-3">
                <FileThumb file={f} className="h-10 w-8" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{f.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {f.status !== "ready"
                      ? f.status === "error"
                        ? "Error"
                        : "Processing…"
                      : e.valid
                        ? f.options.type === "photo"
                          ? `${f.options.copies} × ${f.options.photoSize} photo`
                          : `${e.pages} pages × ${f.options.copies}`
                        : e.error}
                  </span>
                </span>
                <span className="text-sm font-medium tabular-nums">{e.valid ? formatINR(e.total) : "—"}</span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-5 border-t-2 border-border pt-5">
        <PriceSummary lines={orderLines(est)} total={est.total} />
      </div>
      {children}
    </Card>
  );
}
