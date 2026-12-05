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
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");
    const limitCount = Math.min(parseInt(searchParams.get("limit") ?? "200"), 500);

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (userId) filter.userId = userId;

    // Non-superadmin partners only see orders assigned to their shop
    const isSuperAdmin = ADMIN_EMAILS.includes((decoded.email ?? "").toLowerCase());
    if (!isSuperAdmin && decoded.email) {
      const app = await PartnerApplication.findOne({
        email: decoded.email.toLowerCase(),
        status: "approved",
      }).lean();
      // Always restrict — if no shopSlug yet, partner sees nothing until they have a QR
      filter.partnerId = app?.shopSlug ?? "__unassigned__";
    }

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
