import { NextRequest, NextResponse } from "next/server";
import { decodeToken, isAllowedAdmin } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { PartnerApplication, toSlug } from "@/lib/models/partner-application";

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
    });

    if (!app) {
      // Superadmin (env-var based) — no PartnerApplication row, that's fine
      return NextResponse.json({ shopSlug: null, shopName: null });
    }

    // Auto-generate a shopSlug for older partners who registered before the QR system
    if (!app.shopSlug) {
      let baseSlug = toSlug(app.shopName);
      if (!baseSlug) baseSlug = toSlug((decoded.email ?? "").split("@")[0]);
      let shopSlug = baseSlug;
      let counter = 1;
      while (await PartnerApplication.findOne({ shopSlug, _id: { $ne: app._id } }).lean()) {
        shopSlug = `${baseSlug}-${counter++}`;
      }
      app.shopSlug = shopSlug;
      await app.save();
    }

    return NextResponse.json({ shopSlug: app.shopSlug, shopName: app.shopName });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ shopSlug: null });
  }
}
