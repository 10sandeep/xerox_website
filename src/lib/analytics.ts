/**
 * Conversion events. Works with GA4 (gtag) or GTM (dataLayer); a no-op when
 * neither is loaded. Never send personal data (names, phone numbers,
 * addresses, file names) in event parameters.
 */
import type { OrderRecord } from "@/types/order";

type Params = Record<string, string | number | boolean | undefined | object[]>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("event", name, params);
  else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: name, ...params });
}

/**
 * The primary conversion: a real order was placed. Demo orders (saved only in
 * this browser, never sent to a printer) are not reported, so test clicks
 * never inflate conversion numbers. Mark `purchase` as a key event in GA4.
 */
export function trackOrderPlaced(order: OrderRecord) {
  if (order.demo) return;
  trackEvent("purchase", {
    transaction_id: order.id,
    value: order.total,
    currency: "INR",
    payment_type: order.paymentMethod,
    items: order.items.map((it, i) => ({
      item_id: `${it.kind}-${i + 1}`,
      item_name: it.kind === "image" ? "Photo print" : "Document print",
      item_category: it.kind,
      price: it.price,
      quantity: 1,
    })),
  });
}
