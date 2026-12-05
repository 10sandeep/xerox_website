import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/lib/models/order";
import { PartnerApplication } from "@/lib/models/partner-application";
import { UserProfileModel } from "@/lib/models/user-profile";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export async function DELETE(req: NextRequest) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    const email = (decoded.email ?? "").toLowerCase();
    if (!ADMIN_EMAILS.includes(email)) {
      return NextResponse.json({ error: "Superadmin only" }, { status: 403 });
    }

    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [orders, partners, profiles] = await Promise.all([
      (Order as any).deleteMany({}),
      (PartnerApplication as any).deleteMany({}),
      (UserProfileModel as any).deleteMany({}),
    ]);

    return NextResponse.json({
      ok: true,
      deleted: {
        orders: orders.deletedCount,
        partnerApplications: partners.deletedCount,
        userProfiles: profiles.deletedCount,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
