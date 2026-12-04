"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getServiceability } from "@/components/map/location-picker";
import { estimateFile } from "@/lib/pricing";
import { generateOrderId, orderService } from "@/lib/services/orders";
import { authService } from "@/lib/services/auth";
import { paymentMethods, paymentService } from "@/lib/services/payments";
import { useOrder } from "@/lib/store/order-store";
import { formatINR } from "@/lib/utils";
import type { DeliveryAddress, OrderRecord } from "@/types/order";
import { ORDER_STEPS, isStepKey, stepIndex, type OrderStepKey } from "./order-steps";
import { OrderSummary, useOrderEstimate } from "./order-summary";
import { StepConfigure } from "./step-configure";
import { StepConfirmed } from "./step-confirmed";
import { StepDelivery, type StepHandle } from "./step-delivery";
import { StepPayment } from "./step-payment";
import { StepReview } from "./step-review";
import { StepUpload } from "./step-upload";
import { Stepper } from "./stepper";
import { trackOrderPlaced } from "@/lib/analytics";

export function OrderFlow() {
  const order = useOrder();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const est = useOrderEstimate();
  const deliveryRef = useRef<StepHandle>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const pendingOrderRef = useRef<OrderRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const uploadOk = order.files.length > 0 && order.files.every((f) => f.status === "ready");
  const configureOk = uploadOk && order.files.every((f) => estimateFile(f).valid);
  const deliveryOk = configureOk && Boolean(order.address) && Boolean(getServiceability(order.location)?.inZone);

  const maxReachable = !uploadOk ? 0 : !configureOk ? 1 : !deliveryOk ? 2 : 4;

  const requested = params.get("step");
  const [step, setStep] = useState<OrderStepKey>(() => {
    if (order.placedOrder) return "confirmed";
    const want = isStepKey(requested) ? requested : "upload";
    return ORDER_STEPS[Math.min(stepIndex(want), maxReachable)].key;
  });

  // Keep the URL in sync so refresh/back land on a sensible step.
  useEffect(() => {
    const qs = step === "upload" ? "" : `?step=${step}`;
    router.replace(`${pathname}${qs}`, { scroll: false });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = (k: OrderStepKey) => {
    if (k !== "payment") pendingOrderRef.current = null;
    setStep(k);
    setPayError(null);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const idx = stepIndex(step);

  const canContinue = useMemo(() => {
    switch (step) {
      case "upload":
        return uploadOk;
      case "configure":
        return configureOk;
      case "delivery":
        return configureOk;
      case "review":
        return deliveryOk;
      case "payment":
        return deliveryOk && Boolean(order.paymentMethod);
      default:
        return false;
    }
  }, [step, uploadOk, configureOk, deliveryOk, order.paymentMethod]);

  const placeOrder = async () => {
    if (!order.address || !order.paymentMethod) return;
    setBusy(true);
    setPayError(null);
    try {
      const method = paymentMethods.find((m) => m.id === order.paymentMethod);

      if (method?.online && !authService.isSignedIn()) {
        setPayError("Please log in to pay online, or select Pay on delivery.");
        return;
      }

      // Reuse pending order if user cancelled Razorpay modal and is retrying with the same total
      let createdOrder =
        pendingOrderRef.current && pendingOrderRef.current.total === est.total
          ? pendingOrderRef.current
          : null;

      if (!createdOrder) {
        const id = generateOrderId();

        // Upload files to Cloudinary and collect download URLs
        const fileUrls: Record<string, string> = {};
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
        if (cloudName && uploadPreset) {
          for (const f of order.files) {
            try {
              const form = new FormData();
              form.append("file", f.file);
              form.append("upload_preset", uploadPreset);
              // Do NOT send folder param — preset already has folder configured.
              // Sending folder on an unsigned preset with a fixed folder causes 401.
              const resourceType = f.kind === "image" ? "image" : "raw";
              const res = await fetch(
                `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
                { method: "POST", body: form },
              );
              const json = await res.json() as { secure_url?: string; success?: boolean; error?: { message: string } };
              if (json.secure_url && json.success !== false) {
                fileUrls[f.id] = json.secure_url;
              } else {
                console.error("Cloudinary upload error:", json.error?.message ?? "unknown");
              }
            } catch (err) {
              console.error("Cloudinary upload failed:", err);
            }
          }
        }

        const now = new Date().toISOString();
        const record: OrderRecord = {
          id,
          createdAt: now,
          status: "placed",
          statusHistory: [{ status: "placed", at: now }],
          items: order.files.map((f) => {
            const e = estimateFile(f);
            return { name: f.name, kind: f.kind, pages: e.pages, options: f.options, price: e.total, ...(fileUrls[f.id] ? { fileUrl: fileUrls[f.id] } : {}) };
          }),
          address: order.address as DeliveryAddress,
          paymentMethod: order.paymentMethod,
          paymentStatus: method?.online ? "pending" : "cod",
          total: est.total,
          demo: !authService.isSignedIn(),
        };

        const res = await orderService.createOrder(record);
        if (!res.ok) {
          setPayError(res.error);
          return;
        }
        createdOrder = res.data;
        pendingOrderRef.current = createdOrder;
      }

      if (method?.online) {
        const pay = await paymentService.startOnlinePayment({
          orderId: createdOrder.id,
          amountInr: createdOrder.total,
          method: method.id,
          customer: {
            name: order.address.fullName,
            phone: order.address.phone,
          },
        });
        if (!pay.ok) {
          setPayError(pay.error);
          return;
        }
        createdOrder = { ...createdOrder, paymentStatus: "paid" };
      }

      pendingOrderRef.current = null;
      order.setPlacedOrder(createdOrder);
      trackOrderPlaced(createdOrder);
      goTo("confirmed");
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "Something went wrong placing your order.");
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    if (step === "delivery") {
      const ok = await deliveryRef.current?.submit();
      if (ok) goTo("review");
      return;
    }
    if (step === "payment") return placeOrder();
    if (canContinue) {
      const nextKey = ORDER_STEPS[idx + 1].key;
      // Skip configure if all files are already valid — no changes needed
      goTo(nextKey === "configure" && configureOk ? "delivery" : nextKey);
    }
  };

  const nextLabel =
    step === "payment"
      ? `Place order · ${formatINR(est.total)}`
      : step === "review"
        ? "Choose payment"
        : step === "delivery"
          ? "Review order"
          : "Continue";

  if (step === "confirmed" && order.placedOrder) {
    return (
      <div ref={topRef} className="scroll-mt-24">
        <StepConfirmed
          order={order.placedOrder}
          onNewOrder={() => {
            order.reset();
            goTo("upload");
          }}
        />
      </div>
    );
  }

  return (
    <div ref={topRef} className="grid scroll-mt-24 gap-8">
      <Stepper current={step} maxReachable={maxReachable} onSelect={goTo} />

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 pb-28 sm:pb-24 lg:pb-0">
          {/* keyed so each step mounts fresh and rises in */}
          <div key={step} data-reveal>
            {step === "upload" && <StepUpload />}
            {step === "configure" && <StepConfigure />}
            {step === "delivery" && <StepDelivery ref={deliveryRef} />}
            {step === "review" && <StepReview goTo={goTo} />}
            {step === "payment" && <StepPayment error={payError} />}
          </div>

          {/* Desktop / tablet navigation */}
          <div className="mt-8 hidden items-center justify-between gap-3 border-t-2 border-border pt-6 sm:flex">
            <Button variant="ghost" onClick={() => idx > 0 && goTo(ORDER_STEPS[idx - 1].key)} disabled={idx === 0}>
              <ArrowLeft /> Back
            </Button>
            <Button size="lg" onClick={next} disabled={!canContinue || busy}>
              {busy ? <Loader2 className="animate-spin" /> : null}
              {nextLabel} {!busy && step !== "payment" && <ArrowRight />}
            </Button>
          </div>
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <OrderSummary />
        </aside>
      </div>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-bw px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
        <div className="flex items-center gap-3">
          {idx > 0 && (
            <Button variant="outline" size="icon" className="size-12 shrink-0" aria-label="Back" onClick={() => goTo(ORDER_STEPS[idx - 1].key)}>
              <ArrowLeft />
            </Button>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Estimated total</p>
            <p className="font-display text-lg font-bold tabular-nums">{formatINR(est.total)}</p>
          </div>
          <Button size="lg" className="shrink-0" onClick={next} disabled={!canContinue || busy}>
            {busy && <Loader2 className="animate-spin" />}
            {step === "payment" ? "Place order" : nextLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
