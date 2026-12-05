import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { UserProfileModel } from "@/lib/models/user-profile";

export async function GET(req: NextRequest) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    await connectDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const profile = await (UserProfileModel as any).findOne({ uid: decoded.uid }).lean() as Record<string, unknown> | null;
    return NextResponse.json({ deliveryAddress: profile?.deliveryAddress ?? null });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Missing")) {
      return NextResponse.json({ deliveryAddress: null }, { status: 200 });
    }
    return NextResponse.json({ deliveryAddress: null });
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    const body = await req.json() as Record<string, unknown>;
    const deliveryAddress = body.deliveryAddress;
    if (!deliveryAddress || typeof deliveryAddress !== "object") {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }
    await connectDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (UserProfileModel as any).findOneAndUpdate(
      { uid: decoded.uid },
      { $set: { deliveryAddress } },
      { upsert: true },
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}
