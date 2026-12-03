"use client";

import { Banknote, CreditCard, Landmark, Lock, Smartphone } from "lucide-react";
import { LegalLink } from "@/components/layout/legal-page";
import { Alert, Badge } from "@/components/ui/misc";
import { paymentMethods, paymentService } from "@/lib/services/payments";
import { useOrder } from "@/lib/store/order-store";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types/order";

const icons: Record<PaymentMethod, React.ReactNode> = {
  upi: <Smartphone className="size-5" />,
  card: <CreditCard className="size-5" />,
  netbanking: <Landmark className="size-5" />,
  cod: <Banknote className="size-5" />,
};

export function StepPayment({ error }: { error: string | null }) {
  const { paymentMethod, setPaymentMethod } = useOrder();
  const onlineReady = paymentService.isConfigured;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold">Payment method</h1>
        <p className="mt-1 text-muted-foreground">Choose how you&apos;d like to pay.</p>
      </div>

      {!onlineReady && (
        <Alert variant="info" title="Online payments aren't connected yet">
          UPI, card and net banking will be available once the{" "}
          {paymentService.provider === "cashfree" ? "Cashfree" : "Razorpay"} keys are configured. You can still place
          an order with Pay on delivery.
        </Alert>
      )}

      <div role="radiogroup" aria-label="Payment method" className="grid gap-3">
        {paymentMethods.map((m) => {
          const disabled = m.online && !onlineReady;
          const checked = paymentMethod === m.id;
          return (
            <label
              key={m.id}
              className={cn(
                "flex cursor-pointer items-center gap-4 rounded-base border-2 bg-bw p-4 transition-[transform,box-shadow,background-color] duration-100",
                checked ? "border-border bg-main translate-x-(--box-shadow-x) translate-y-(--box-shadow-y)" : "border-border shadow-shadow hover:bg-primary-soft",
                disabled && "cursor-not-allowed opacity-55 hover:border-border",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
              )}
            >
              <input
                type="radio"
                name="payment"
                value={m.id}
                checked={checked}
                disabled={disabled}
                onChange={() => setPaymentMethod(m.id)}
                className="sr-only"
              />
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-lg border-2",
                  checked ? "border-border bg-bw text-text" : "border-border text-muted-foreground",
                )}
              >
                {icons[m.id]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{m.label}</span>
                <span className="block text-[13px] text-muted-foreground">{m.description}</span>
              </span>
              {disabled ? (
                <Badge variant="muted">Not configured</Badge>
              ) : (
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border-2",
                    checked ? "border-black" : "border-border",
                  )}
                  aria-hidden
                >
                  {checked && <span className="size-2.5 rounded-full bg-black" />}
                </span>
              )}
            </label>
          );
        })}
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="size-3.5" aria-hidden /> Payments are processed by a PCI-DSS compliant gateway. We never store
        card details.
      </p>

      <p className="rounded-base border-2 border-border bg-bw p-3.5 text-sm leading-relaxed">
        By placing this order, you agree to our <LegalLink href="/terms">Terms & Conditions</LegalLink> and{" "}
        <LegalLink href="/refund-policy">Refund & Cancellation Policy</LegalLink>, and confirm you have the right to
        print the uploaded files. See how we handle your files in our{" "}
        <LegalLink href="/privacy">Privacy Policy</LegalLink>.
      </p>
    </div>
  );
}
