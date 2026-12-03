import { NextRequest, NextResponse } from "next/server";
import { adminDb, isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";

const VALID_STATUSES = ["placed", "accepted", "printing", "printed", "out_for_delivery", "delivered", "cancelled"];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const { status } = await req.json();

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const ref = adminDb().collection("orders").doc(id.toUpperCase());
    const snap = await ref.get();
    if (!snap.exists) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const existing = snap.data()!;
    const now = new Date().toISOString();
    const updated = {
      ...existing,
      status,
      statusHistory: [...(existing.statusHistory ?? []), { status, at: now }],
    };

    await ref.set(updated);
    return NextResponse.json({ data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
