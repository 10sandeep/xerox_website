import { NextRequest, NextResponse } from "next/server";
import { adminDb, isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const snap = await adminDb().collection("orders").doc(id.toUpperCase()).get();
    if (!snap.exists) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    return NextResponse.json({ data: snap.data() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
