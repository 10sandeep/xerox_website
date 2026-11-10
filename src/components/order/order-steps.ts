export const ORDER_STEPS = [
  { key: "upload", label: "Upload" },
  { key: "configure", label: "Preferences" },
  { key: "delivery", label: "Delivery" },
  { key: "review", label: "Review" },
  { key: "payment", label: "Payment" },
  { key: "confirmed", label: "Confirmed" },
] as const;

export type OrderStepKey = (typeof ORDER_STEPS)[number]["key"];

export const stepIndex = (k: OrderStepKey) => ORDER_STEPS.findIndex((s) => s.key === k);

export function isStepKey(v: string | null): v is OrderStepKey {
  return ORDER_STEPS.some((s) => s.key === v);
}
