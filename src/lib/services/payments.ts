/**
 * Payments service.
 *
 * TODO(payments): add a server route `app/api/payments/create-order/route.ts` that
 * creates a Razorpay order (or Cashfree payment session) using the SECRET key,
 * then open the provider checkout on the client and verify the signature on a
 * second server route / webhook before marking the order paid in Supabase.
 * Never mark an order "paid" from the client.
 */
import type { PaymentMethod } from "@/types/order";
import { integrations, notConfigured, type ServiceResult } from "./integrations";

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

  async startOnlinePayment(_args: {
    orderId: string;
    amountInr: number;
    method: PaymentMethod;
  }): Promise<ServiceResult<{ paymentId: string; verified: boolean }>> {
    if (!integrations.payments) {
      return notConfigured(integrations.paymentProvider === "cashfree" ? "Cashfree payments" : "Razorpay payments");
    }
    throw new Error("TODO: implement provider checkout + server verification");
  },
};
