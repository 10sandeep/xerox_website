import { NextRequest, NextResponse } from "next/server";
import { adminDb, isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "200"), 500);

    const db = adminDb();
    let ref: FirebaseFirestore.Query = db.collection("orders").orderBy("createdAt", "desc").limit(limit);

    if (status && status !== "all") ref = ref.where("status", "==", status);
    if (userId) ref = ref.where("userId", "==", userId);

    const snap = await ref.get();
    const orders = snap.docs.map((d) => d.data());

    return NextResponse.json({ data: orders });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
