"use client";

import { useState } from "react";
import { ChevronDown, CopyCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, Badge } from "@/components/ui/misc";
import { FileThumb } from "@/components/upload/file-card";
import { PrintOptionsForm, describeOptions } from "@/components/print/print-options-form";
import { estimateFile } from "@/lib/pricing";
import { useOrder } from "@/lib/store/order-store";
import { cn, formatINR } from "@/lib/utils";

export function StepConfigure() {
  const order = useOrder();
  const [openId, setOpenId] = useState<string | null>(order.files[0]?.id ?? null);
  const docs = order.files.filter((f) => f.options.type === "document");

  const applyToAll = (sourceId: string) => {
    const src = order.files.find((f) => f.id === sourceId);
    if (!src || src.options.type !== "document") return;
    const { colorMode, sides, paperSize, copies, binding } = src.options;
    docs.forEach((f) => f.id !== sourceId && order.updateOptions(f.id, { colorMode, sides, paperSize, copies, binding }));
  };

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold">Printing preferences</h1>
        <p className="mt-1 text-muted-foreground">Choose how each file should be printed. Prices update as you go.</p>
      </div>

      {order.files.some((f) => f.pageCountManual && !f.pageCount) && (
        <Alert variant="warning" title="Page count needed">
          We can&apos;t count pages in Word or PowerPoint files in the browser. Enter the page count for each so we can
          estimate the price.
        </Alert>
      )}

      <div className="grid gap-3">
        {order.files.map((f) => {
          const est = estimateFile(f);
          const open = openId === f.id;
          return (
            <div key={f.id} className={cn("rounded-xl border-2 bg-bw", open ? "border-border" : "border-border")}>
              <button
                type="button"
                onClick={() => setOpenId(open ? null : f.id)}
                aria-expanded={open}
                className="flex w-full cursor-pointer items-center gap-3.5 p-3.5 text-left"
              >
                <FileThumb file={f} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{f.name}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                    {est.valid ? describeOptions(f) : <span className="text-warning">{est.error}</span>}
                  </span>
                </span>
                <span className="text-sm font-semibold tabular-nums">{est.valid ? formatINR(est.total) : "—"}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
              </button>
              {open && (
                <div className="grid gap-5 border-t-2 border-border p-4 sm:p-5">
                  {f.pageCountManual && (
                    <div className="flex flex-wrap items-center gap-3">
                      <label htmlFor={`pc-${f.id}`} className="text-sm font-medium">
                        Page count
                      </label>
                      <input
                        id={`pc-${f.id}`}
                        type="number"
                        min={1}
                        max={2000}
                        inputMode="numeric"
                        placeholder="e.g. 12"
                        value={f.pageCount ?? ""}
                        onChange={(e) => {
                          const n = parseInt(e.target.value, 10);
                          order.setManualPageCount(f.id, Number.isNaN(n) || n < 1 ? null : Math.min(n, 2000));
                        }}
                        className="h-10 w-28 rounded-lg border-2 border-input px-3 text-sm focus:outline-none focus:shadow-shadow"
                      />
                      <Badge variant="muted">Confirmed by partner</Badge>
                    </div>
                  )}
                  <PrintOptionsForm
                    file={f}
                    onChange={(patch) => order.updateOptions(f.id, patch)}
                    onModeChange={(m) => order.setPrintMode(f.id, m)}
                  />
                  {docs.length > 1 && f.options.type === "document" && (
                    <Button type="button" variant="soft" size="sm" className="justify-self-start" onClick={() => applyToAll(f.id)}>
                      <CopyCheck /> Apply these settings to all documents
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
