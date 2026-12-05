import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { PartnerApplication } from "@/lib/models/partner-application";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, shopName, email, phone } = body as {
      name?: string;
      shopName?: string;
      email?: string;
      phone?: string;
    };

    if (!name || !shopName || !email) {
      return NextResponse.json({ error: "name, shopName, and email are required" }, { status: 400 });
    }

    await connectDB();

    const existing = await PartnerApplication.findOne({ email: email.toLowerCase() }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An application with this email already exists." },
        { status: 409 },
      );
    }

    await PartnerApplication.create({ name, shopName, email, phone });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Partner apply error:", err);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}
