"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/misc";
import { PriceSummary } from "@/components/print/price-summary";
import { PrintOptionsForm } from "@/components/print/print-options-form";
import { FileCard } from "@/components/upload/file-card";
import { FileDropzone } from "@/components/upload/file-dropzone";
import { estimateFile, rateCard } from "@/lib/pricing";
import { useOrder } from "@/lib/store/order-store";
import { OrderLink, useAuthGate } from "@/components/auth/auth-gate";

export function QuickOrder() {
  const order = useOrder();
  const router = useRouter();
  const gate = useAuthGate();
  const [errors, setErrors] = useState<string[]>([]);
  const file = order.files[0];
  const extra = order.files.length - 1;
  const est = file ? estimateFile(file) : null;
  const canContinue = Boolean(file && est?.valid && order.files.every((f) => f.status === "ready" && estimateFile(f).valid));

  return (
    // Rendered inside the Pricing section, between the price cards and the calculator.
    <div id="quick-order" className="mt-6 scroll-mt-24">
      <Card data-reveal className="overflow-hidden shadow-shadow">
        <div className="flex flex-col gap-1 border-b-2 border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h2 className="font-sans text-base font-semibold">Quick order</h2>
            <p className="text-sm text-muted-foreground">Upload a file to see your price instantly.</p>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5" aria-hidden /> Files stay on your device until you place the order
          </p>
        </div>

        {!file ? (
          <div className="p-5 sm:p-7">
            <FileDropzone
              multiple={false}
              onFiles={(files) => {
                if (gate && !gate.requireAuth("/order")) return;
                setErrors(order.addFiles(files));
              }}
            />
            {errors.length > 0 && (
              <Alert variant="error" className="mt-4" title="Couldn't add that file">
                {errors.join(" ")}
              </Alert>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_340px]">
            <div className="grid gap-6 p-5 sm:p-7">
              <FileCard
                file={file}
                onRemove={() => order.removeFile(file.id)}
                onReplace={(f) => {
                  const err = order.replaceFile(file.id, f);
                  setErrors(err ? [err] : []);
                }}
                onPageCount={(n) => order.setManualPageCount(file.id, n)}
              />
              {errors.length > 0 && <Alert variant="error">{errors.join(" ")}</Alert>}
              {extra > 0 && (
                <p className="-mt-3 text-sm text-muted-foreground">
                  + {extra} more {extra === 1 ? "file" : "files"} in your order ·{" "}
                  <OrderLink href="/order" className="font-medium text-ink hover:underline">
                    Manage all
                  </OrderLink>
                </p>
              )}
              {file.status === "ready" && (
                <PrintOptionsForm
                  file={file}
                  onChange={(patch) => order.updateOptions(file.id, patch)}
                  onModeChange={(m) => order.setPrintMode(file.id, m)}
                />
              )}
            </div>
            <aside className="flex flex-col gap-5 border-t-2 border-border bg-muted p-5 sm:p-7 lg:border-t-0 lg:border-l-2">
              <h3 className="font-sans text-sm font-semibold">Price estimate</h3>
              <PriceSummary
                lines={[
                  {
                    label: "Printing",
                    value: est?.valid ? est.printCost : null,
                    detail: est?.valid && file.options.type === "document" ? `${est.pages} pages × ${file.options.copies} ${file.options.copies === 1 ? "copy" : "copies"}` : est?.error,
                  },
                  ...(est?.valid && est.bindingCost > 0 ? [{ label: "Binding", value: est.bindingCost }] : []),
                  { label: "Delivery", value: null, detail: `From ₹${rateCard.delivery.baseFee}, set at next step` },
                ]}
                total={(est?.valid ? est.total : 0) + rateCard.platformFee}
                totalLabel="Estimate (excl. delivery)"
              />
              <Button
                size="lg"
                className="mt-auto w-full"
                disabled={!canContinue}
                onClick={() => {
                  if (gate && !gate.requireAuth("/order?step=delivery")) return;
                  router.push("/order?step=delivery");
                }}
              >
                Continue to Delivery <ArrowRight />
              </Button>
              <Button variant="link" className="-mt-2 self-center text-[13px]" asChild>
                <OrderLink href="/order">Add more files or photos</OrderLink>
              </Button>
            </aside>
          </div>
        )}
      </Card>
    </div>
  );
}
