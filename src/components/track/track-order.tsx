"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Loader2, MapPin, PackageSearch, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, Badge } from "@/components/ui/misc";
import { orderService } from "@/lib/services/orders";
import { trackSchema, type TrackValues } from "@/lib/validation/schemas";
import { formatINR } from "@/lib/utils";
import type { OrderRecord } from "@/types/order";
import { OrderTimeline, formatTimestamp } from "./order-timeline";
import { RevealText } from "@/components/motion/reveal-text";

export function TrackOrder() {
  const params = useSearchParams();
  const initial = params.get("id") ?? "";
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<OrderRecord[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TrackValues>({ resolver: zodResolver(trackSchema), defaultValues: { orderId: initial } });

  const lookup = useCallback(async (id: string) => {
    setLoading(true);
    setNotFound(false);
    const res = await orderService.getOrder(id);
    setLoading(false);
    if (res.ok && res.data) setOrder(res.data);
    else {
      setOrder(null);
      setNotFound(true);
    }
  }, []);

  useEffect(() => {
    void orderService.listRecent().then(setRecent);
    if (initial) {
      const parsed = trackSchema.safeParse({ orderId: initial });
      if (parsed.success) void lookup(parsed.data.orderId);
    }
  }, [initial, lookup]);

  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <div className="text-center">
        <span data-reveal="pop" className="mx-auto grid size-12 place-items-center rounded-xl border-2 border-primary-soft-border bg-primary-soft text-ink">
          <PackageSearch className="size-6" aria-hidden />
        </span>
        <h1 data-reveal="text" className="mt-5 text-3xl font-bold sm:text-4xl">
          <RevealText text="Track your order" />
        </h1>
        <p data-reveal className="mt-2 text-muted-foreground">Enter the order ID from your confirmation.</p>
      </div>

      <form
        data-reveal
        onSubmit={handleSubmit((v) => lookup(trackSchema.parse(v).orderId))}
        className="grid gap-2"
        noValidate
      >
        <label htmlFor="orderId" className="sr-only">
          Order ID
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="orderId"
              placeholder="e.g. PR-7K3M9Q2A"
              autoCapitalize="characters"
              className="h-12 pl-10 font-medium tracking-wide uppercase"
              aria-invalid={!!errors.orderId}
              aria-describedby={errors.orderId ? "orderId-error" : undefined}
              {...register("orderId")}
            />
          </div>
          <Button type="submit" size="lg" disabled={loading}>
            {loading && <Loader2 className="animate-spin" />} Track
          </Button>
        </div>
        {errors.orderId && (
          <p id="orderId-error" role="alert" className="text-[13px] text-destructive">
            {errors.orderId.message}
          </p>
        )}
        <p className="text-[13px] text-muted-foreground">
          Want to see how tracking looks?{" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-ink hover:underline"
            onClick={() => {
              setValue("orderId", "SAMPLE");
              void lookup("SAMPLE");
            }}
          >
            View a sample order
          </button>
        </p>
      </form>

      {notFound && (
        <Alert variant="error" title="Order not found">
          {orderService.isConfigured
            ? "Check the ID and try again, or sign in with the account you ordered from."
            : "No order with that ID exists on this device. In demo mode, orders are only stored in the browser where they were placed."}
        </Alert>
      )}

      {order && (
        <Card data-reveal className="overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-border p-5 sm:p-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Order</p>
              <p className="mt-1 font-display text-xl font-bold tracking-wide">{order.id}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">Placed {formatTimestamp(order.createdAt)}</p>
            </div>
            {order.id === "SAMPLE" ? (
              <Badge variant="warning">Sample data</Badge>
            ) : order.demo ? (
              <Badge variant="warning">Demo: not sent to a partner</Badge>
            ) : null}
          </div>

          <div className="grid gap-8 p-5 sm:p-6 md:grid-cols-[1fr_240px]">
            <div>
              <OrderTimeline order={order} />
              {order.demo && order.id !== "SAMPLE" && (
                <p className="mt-6 text-[13px] text-muted-foreground">
                  Live status updates appear here once the order system is connected. Demo orders stay at “Order
                  placed”.
                </p>
              )}
            </div>
            <div className="grid content-start gap-5 text-sm">
              <div className="rounded-xl border-2 border-border bg-muted p-4">
                <p className="flex items-center gap-2 font-semibold">
                  <Clock className="size-4 text-ink" aria-hidden /> Estimated delivery
                </p>
                <p className="mt-1 text-muted-foreground">
                  {order.estimatedDelivery
                    ? `By ${new Date(order.estimatedDelivery).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`
                    : "Available once a partner accepts your order"}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  <MapPin className="size-4 text-ink" aria-hidden /> Delivering to
                </p>
                <p className="mt-1 text-muted-foreground">{order.address.addressLine}</p>
              </div>
              <div>
                <p className="font-semibold">Items</p>
                <ul className="mt-1 grid gap-1 text-muted-foreground">
                  {order.items.map((it, i) => (
                    <li key={i} className="flex justify-between gap-2">
                      <span className="truncate">{it.name}</span>
                      <span className="tabular-nums">{formatINR(it.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 flex justify-between border-t-2 border-border pt-2 font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(order.total)}</span>
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {recent.length > 0 && !order && (
        <div>
          <p className="text-sm font-semibold">Recent orders on this device</p>
          <ul className="mt-3 grid gap-2">
            {recent.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/track?id=${o.id}`}
                  className="flex items-center justify-between rounded-xl border-2 border-border bg-bw px-4 py-3 text-sm transition-colors hover:border-border"
                >
                  <span className="font-semibold tracking-wide">{o.id}</span>
                  <span className="text-muted-foreground">{formatTimestamp(o.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
