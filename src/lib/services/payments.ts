/**
 * Payments service — Razorpay Standard Web Checkout integration.
 *
 * Flow:
 *   1. Call backend POST /api/payments/create-order to create a Razorpay order
 *   2. Load Razorpay checkout.js and open the payment modal
 *   3. On payment success, send razorpay_order_id, razorpay_payment_id, and
 *      razorpay_signature to backend POST /api/payments/verify
 *   4. Only treat the payment as paid once the backend signature check passes
 */
import type { PaymentMethod } from "@/types/order";
import { authService } from "./auth";
import { API_BASE, integrations, notConfigured, type ServiceResult } from "./integrations";

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (response: RazorpayFailedResponse) => void) => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
    method?: string;
  };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler: (response: RazorpaySuccessResponse) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const paymentMethods: {
  id: PaymentMethod;
  label: string;
  description: string;
  online: boolean;
}[] = [
  { id: "upi", label: "UPI", description: "Google Pay, PhonePe, Paytm or any UPI app", online: true },
  { id: "card", label: "Debit / Credit card", description: "Visa, Mastercard, RuPay", online: true },
  { id: "netbanking", label: "Net banking", description: "All major Indian banks", online: true },
  { id: "cod", label: "Pay on delivery", description: "Pay by UPI or cash when your prints arrive", online: false },
];

export const paymentService = {
  isConfigured: integrations.payments,
  provider: integrations.paymentProvider,

  async startOnlinePayment(args: {
    orderId: string;
    amountInr: number;
    method: PaymentMethod;
    customer?: { name?: string; email?: string; phone?: string };
  }): Promise<ServiceResult<{ paymentId: string; verified: boolean }>> {
    if (!integrations.payments) {
      return notConfigured(integrations.paymentProvider === "cashfree" ? "Cashfree payments" : "Razorpay payments");
    }

    const token = authService.getToken();
    if (!token) {
      return { ok: false, error: "Please log in to pay online, or select Pay on delivery." };
    }

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded || !window.Razorpay) {
      return { ok: false, error: "Unable to load Razorpay checkout. Check your internet connection and try again." };
    }

    // Step 1: Create Razorpay order on backend
    let createData: {
      razorpayOrderId: string;
      amount: number;
      currency: string;
      keyId?: string;
    };

    try {
      const createRes = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId: args.orderId,
          amountInr: args.amountInr,
        }),
      });

      const createJson = await createRes.json().catch(() => ({}));
      if (!createRes.ok) {
        return { ok: false, error: createJson.error || "Could not initiate payment." };
      }
      createData = createJson.data;
    } catch {
      return { ok: false, error: "Cannot reach payment server. Ensure the backend is running." };
    }

    const checkoutKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || createData.keyId;
    if (!checkoutKey) {
      return notConfigured("Razorpay payments");
    }

    const user = authService.getUser();
    const rzpMethod = args.method === "upi" || args.method === "card" || args.method === "netbanking" ? args.method : undefined;

    // Step 2: Open Razorpay Checkout modal & Step 3: Verify signature on backend
    return new Promise((resolve) => {
      let settled = false;
      const finish = (res: ServiceResult<{ paymentId: string; verified: boolean }>) => {
        if (settled) return;
        settled = true;
        resolve(res);
      };

      const RazorpayCtor = window.Razorpay!;
      const rzp = new RazorpayCtor({
        key: checkoutKey,
        amount: createData.amount,
        currency: createData.currency || "INR",
        name: "Printora",
        description: `Print order ${args.orderId}`,
        order_id: createData.razorpayOrderId,
        prefill: {
          name: args.customer?.name || user?.fullName || undefined,
          email: args.customer?.email || user?.email || undefined,
          contact: args.customer?.phone || user?.phone || undefined,
          ...(rzpMethod ? { method: rzpMethod } : {}),
        },
        theme: { color: "#88aaee" },
        modal: {
          ondismiss: () => {
            finish({ ok: false, error: "Payment cancelled. You can try again or choose Pay on delivery." });
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyJson = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyJson.data?.verified) {
              finish({
                ok: false,
                error: verifyJson.error || "Payment verification failed. Contact support if money was deducted.",
              });
              return;
            }

            finish({
              ok: true,
              data: {
                paymentId: response.razorpay_payment_id,
                verified: true,
              },
            });
          } catch {
            finish({
              ok: false,
              error: "Network error while verifying payment. Please check your order status before retrying.",
            });
          }
        },
      });

      rzp.on("payment.failed", (response) => {
        finish({
          ok: false,
          error: response.error?.description || "Payment failed. Please try another method.",
        });
      });

      rzp.open();
    });
  },
};
