import { NextRequest, NextResponse } from "next/server";
import { adminDb, isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const db = adminDb();
    const snap = await db.collection("orders").get();
    const orders = snap.docs.map((d) => d.data());

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((s, o) => s + (o.total ?? 0), 0);
    const printingRevenue = orders.reduce((s, o) => s + (o.itemsTotal ?? 0), 0);
    const deliveryRevenue = orders.reduce((s, o) => s + (o.deliveryFee ?? 0), 0);
    const platformRevenue = orders.reduce((s, o) => s + (o.platformFee ?? 0), 0);

    const byStatus: Record<string, number> = {};
    for (const o of orders) {
      const s = o.status ?? "unknown";
      byStatus[s] = (byStatus[s] ?? 0) + 1;
    }

    const byPaymentMethod: Record<string, number> = {};
    for (const o of orders) {
      const m = o.paymentMethod ?? "unknown";
      byPaymentMethod[m] = (byPaymentMethod[m] ?? 0) + 1;
    }

    const byPaymentStatus: Record<string, { count: number; revenue: number }> = {};
    for (const o of orders) {
      const ps = o.paymentStatus ?? "unknown";
      if (!byPaymentStatus[ps]) byPaymentStatus[ps] = { count: 0, revenue: 0 };
      byPaymentStatus[ps].count++;
      byPaymentStatus[ps].revenue += o.total ?? 0;
    }

    // Recent 10 orders
    const recentOrders = orders
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .slice(0, 10);

    // User count via Auth
    let totalUsers = 0;
    try {
      const { adminAuth } = await import("@/lib/firebase-admin");
      const list = await adminAuth().listUsers(1000);
      totalUsers = list.users.length;
    } catch {}

    return NextResponse.json({
      data: {
        totalOrders,
        totalRevenue,
        printingRevenue,
        deliveryRevenue,
        platformRevenue,
        totalUsers,
        byStatus,
        byPaymentMethod,
        byPaymentStatus,
        recentOrders,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    console.error("Admin stats error:", err);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
