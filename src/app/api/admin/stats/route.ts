import { NextRequest, NextResponse } from "next/server";
import { decodeToken, isAllowedAdmin } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/lib/models/order";
import { PartnerApplication } from "@/lib/models/partner-application";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export async function GET(req: NextRequest) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    if (!await isAllowedAdmin(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    // Partners only see their own shop's orders
    const filter: Record<string, unknown> = {};
    const isSuperAdmin = ADMIN_EMAILS.includes((decoded.email ?? "").toLowerCase());
    if (!isSuperAdmin && decoded.email) {
      const app = await PartnerApplication.findOne({
        email: decoded.email.toLowerCase(),
        status: "approved",
      }).lean();
      filter.partnerId = app?.shopSlug ?? "__unassigned__";
    }

    const orders = await Order.find(filter).lean();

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

    const totalUsers = userIds.size;

    // Last 7 days daily trend
    const dailyOrders: { date: string; orders: number; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dailyOrders.push({ date: d.toISOString().slice(0, 10), orders: 0, revenue: 0 });
    }
    for (const o of orders) {
      const dateStr = (o.createdAt ?? "").slice(0, 10);
      const day = dailyOrders.find((d) => d.date === dateStr);
      if (day) { day.orders++; day.revenue += o.total ?? 0; }
    }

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
        dailyOrders,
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
