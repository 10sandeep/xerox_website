import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay is not configured." }, { status: 500 });
    }

    const { amountInr, orderId } = await req.json();
    const amountPaise = Math.round(Number(amountInr) * 100);

    if (!amountPaise || amountPaise < 100) {
      return NextResponse.json({ error: "Amount must be at least ₹1." }, { status: 400 });
    }

    // Use Razorpay REST API directly — avoids CJS/ESM interop issues in Next.js
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `rcpt_${orderId ?? Date.now()}`.slice(0, 40),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Razorpay order error:", data);
      return NextResponse.json({ error: data?.error?.description || "Failed to create payment order." }, { status: 500 });
    }

    return NextResponse.json({
      data: {
        razorpayOrderId: data.id,
        amount: data.amount,
        currency: data.currency,
        keyId,
      },
    });
  } catch (err) {
    console.error("create-order route error:", err);
    return NextResponse.json({ error: "Failed to create payment order." }, { status: 500 });
  }
}
