import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { OtpModel } from "@/lib/models/otp";

export async function POST(req: NextRequest) {
  try {
    const { email, code } = (await req.json()) as { email?: string; code?: string };
    if (!email || !code) {
      return NextResponse.json({ error: "Email and code required" }, { status: 400 });
    }

    await connectDB();

    const otp = await OtpModel.findOne({
      email: email.toLowerCase(),
      used: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otp) {
      return NextResponse.json({ error: "OTP expired or not found" }, { status: 400 });
    }
    if (otp.code !== code.trim()) {
      return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
    }

    await OtpModel.updateOne({ _id: otp._id }, { used: true });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("verify-otp error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
