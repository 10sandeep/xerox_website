import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";

const rzp = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  try {
    const { amountInr, orderId } = await req.json();

    const amountPaise = Math.round(amountInr * 100);
    if (!amountPaise || amountPaise < 100) {
      return NextResponse.json({ error: "Amount must be at least ₹1." }, { status: 400 });
    }

    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `receipt_${orderId ?? Date.now()}`,
    });

    return NextResponse.json({
      data: {
        razorpayOrderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (err: unknown) {
    console.error("Razorpay create-order error:", err);
    return NextResponse.json({ error: "Failed to create payment order." }, { status: 500 });
  }
}
