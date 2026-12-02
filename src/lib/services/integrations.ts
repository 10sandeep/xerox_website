/**
 * Integration status, derived from public env vars.
 * Every service in this folder checks these flags and falls back to an honest
 * "not configured" / demo behaviour instead of faking success.
 */
const env = (v: string | undefined) => Boolean(v && v.trim().length > 0);

/** Empty string ("") uses same-origin `/api/*` behind Nginx; undefined falls back to local dev API. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const integrations = {
  supabase: env(process.env.NEXT_PUBLIC_SUPABASE_URL) && env(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  backend: true,
  firebase: env(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  googleMaps: env(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
  payments:
    (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER === "cashfree" && env(process.env.NEXT_PUBLIC_CASHFREE_APP_ID)) ||
    (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER !== "cashfree" && env(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID)),
  paymentProvider: (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER === "cashfree" ? "cashfree" : "razorpay") as
    | "razorpay"
    | "cashfree",
  fcm: env(process.env.NEXT_PUBLIC_FIREBASE_API_KEY) && env(process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY),
} as const;

export class NotConfiguredError extends Error {
  constructor(public service: string) {
    super(`${service} isn't connected yet. Add its keys to .env.local to enable it.`);
    this.name = "NotConfiguredError";
  }
}

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string; notConfigured?: boolean };

export const notConfigured = (service: string): ServiceResult<never> => ({
  ok: false,
  error: new NotConfiguredError(service).message,
  notConfigured: true,
});
