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
    const orders = await Order.find({}).lean();

    const byStatus: Record<string, number> = {};
    const byPaymentMethod: Record<string, number> = {};
    const byPaymentStatus: Record<string, { count: number; revenue: number }> = {};
    const userIds = new Set<string>();

    let totalRevenue = 0;
    let printingRevenue = 0;
    let deliveryRevenue = 0;
    let platformRevenue = 0;

    for (const o of orders) {
      totalRevenue += o.total ?? 0;
      printingRevenue += (o as { itemsTotal?: number }).itemsTotal ?? 0;
      deliveryRevenue += (o as { deliveryFee?: number }).deliveryFee ?? 0;
      platformRevenue += (o as { platformFee?: number }).platformFee ?? 0;

      byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
      byPaymentMethod[o.paymentMethod] = (byPaymentMethod[o.paymentMethod] ?? 0) + 1;

      const ps = o.paymentStatus ?? "unknown";
      if (!byPaymentStatus[ps]) byPaymentStatus[ps] = { count: 0, revenue: 0 };
      byPaymentStatus[ps].count++;
      byPaymentStatus[ps].revenue += o.total ?? 0;

      if ((o as { userId?: string }).userId) userIds.add((o as { userId?: string }).userId!);
    }

    // Try to get real user count from Firebase Admin Auth
    let totalUsers = userIds.size;
    try {
      const { adminAuth } = await import("@/lib/firebase-admin");
      const list = await adminAuth().listUsers(1000);
      totalUsers = list.users.length;
    } catch {}

    const recentOrders = [...orders]
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .slice(0, 10);

    return NextResponse.json({
      data: {
        totalOrders: orders.length,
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
    if (msg.includes("token") || msg.includes("Forbidden") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    console.error("Admin stats error:", err);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
