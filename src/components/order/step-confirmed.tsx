"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, CheckCircle2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/misc";
import { OrderConfetti } from "@/components/ui/confetti";
import { formatINR } from "@/lib/utils";
import type { OrderRecord } from "@/types/order";

export function StepConfirmed({ order, onNewOrder }: { order: OrderRecord; onNewOrder: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked; the ID is still visible on screen.
    }
  };

  return (
    <div className="mx-auto grid max-w-xl gap-6 py-4 text-center">
      <OrderConfetti />
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft">
        <CheckCircle2 className="size-8 text-success" aria-hidden />
      </span>
      <div>
        <h1 className="text-3xl font-bold">Order placed</h1>
        <p className="mt-2 text-muted-foreground">
          Keep your order ID handy to track your prints.
        </p>
      </div>

      <Card className="p-6 text-left">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Order ID</p>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <p className="font-display text-2xl font-bold tracking-wide tabular-nums">{order.id}</p>
          <Button variant="outline" size="sm" onClick={copy} aria-label="Copy order ID">
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t-2 border-border pt-5 text-sm">
          <div>
            <dt className="text-muted-foreground">Items</dt>
            <dd className="mt-0.5 font-semibold">{order.items.length}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Estimated total</dt>
            <dd className="mt-0.5 font-semibold">{formatINR(order.total)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Payment</dt>
            <dd className="mt-0.5 font-semibold">{order.paymentStatus === "cod" ? "Pay on delivery" : order.paymentStatus === "paid" ? "Paid" : "Pending"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Deliver to</dt>
            <dd className="mt-0.5 truncate font-semibold">{order.address.addressLine}</dd>
          </div>
        </dl>
      </Card>

      {order.demo && (
        <Alert variant="warning" title="Demo mode" className="text-left">
          No backend is connected, so this order was saved on this device only. It has not been sent to a printing
          partner and won&apos;t be printed or delivered.
        </Alert>
      )}

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Button size="lg" asChild>
          <Link href={`/track?id=${order.id}`}>Track order</Link>
        </Button>
        <Button size="lg" variant="outline" onClick={onNewOrder}>
          Start a new order
        </Button>
      </div>
    </div>
  );
}
