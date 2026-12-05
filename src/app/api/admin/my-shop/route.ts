import { NextRequest, NextResponse } from "next/server";
import { decodeToken, isAllowedAdmin } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { PartnerApplication } from "@/lib/models/partner-application";

export async function GET(req: NextRequest) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    const allowed = await isAllowedAdmin(decoded.email);
    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const app = await PartnerApplication.findOne({
      email: (decoded.email ?? "").toLowerCase(),
      status: "approved",
    }).lean();

    // Superadmins (env-var based) won't have a PartnerApplication row — that's fine
    return NextResponse.json({ shopSlug: app?.shopSlug ?? null, shopName: app?.shopName ?? null });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ shopSlug: null });
  }
}
