import { NextRequest, NextResponse } from "next/server";
import { isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/lib/models/order";

const VALID_STATUSES = ["placed", "accepted", "printing", "printed", "out_for_delivery", "delivered", "cancelled"];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const { id } = await params;
    const { status } = await req.json();

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const now = new Date().toISOString();
    const updated = await Order.findOneAndUpdate(
      { id: id.toUpperCase() },
      {
        $set: { status },
        $push: { statusHistory: { status, at: now } },
      },
      { new: true },
    ).lean();

    if (!updated) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    return NextResponse.json({ data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
