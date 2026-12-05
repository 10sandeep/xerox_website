import { NextRequest, NextResponse } from "next/server";
import { decodeToken, isAllowedAdmin } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/lib/models/order";

export async function GET(req: NextRequest) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    if (!await isAllowedAdmin(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    // Aggregate unique users from orders collection
    const userStats = await Order.aggregate([
      { $match: { userId: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: "$userId",
          email: { $last: "$userEmail" },
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$total" },
          lastOrderAt: { $max: "$createdAt" },
          firstOrderAt: { $min: "$createdAt" },
        },
      },
      { $sort: { lastOrderAt: -1 } },
      { $limit: 500 },
    ]);

    const users = userStats.map((u) => ({
      id: u._id,
      email: u.email ?? "",
      displayName: "",
      photoURL: null,
      createdAt: u.firstOrderAt ?? "",
      lastSignIn: u.lastOrderAt ?? "",
      orderCount: u.orderCount,
      totalSpent: u.totalSpent,
      disabled: false,
    }));

    return NextResponse.json({ data: users });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    console.error("Admin users error:", err);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
