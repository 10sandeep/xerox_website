import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/lib/models/order";

/** POST /api/orders — create a new order */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body?.id || !body?.items || !body?.address) {
      return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
    }

    const existing = await Order.findOne({ id: body.id }).lean();
    if (existing) {
      return NextResponse.json({ data: existing }, { status: 200 });
    }

    const order = await Order.create(body);
    return NextResponse.json({ data: order.toObject() }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

/** GET /api/orders?userId=xxx — list recent orders for a user */
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const limitCount = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limitCount)
      .lean();

    return NextResponse.json({ data: orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
