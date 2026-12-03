import { NextRequest, NextResponse } from "next/server";
import { isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/lib/models/order";

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");
    const limitCount = Math.min(parseInt(searchParams.get("limit") ?? "200"), 500);

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (userId) filter.userId = userId;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(limitCount)
      .lean();

    return NextResponse.json({ data: orders });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    console.error("Admin GET /orders error:", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
