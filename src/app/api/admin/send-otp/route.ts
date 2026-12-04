import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { connectDB } from "@/lib/mongodb";
import { OtpModel } from "@/lib/models/otp";

const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("send-otp: RESEND_API_KEY is not set");
      return NextResponse.json({ error: "Email service not configured (RESEND_API_KEY missing)" }, { status: 500 });
    }

    const { email } = (await req.json()) as { email?: string };
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const normalized = email.toLowerCase();
    if (!ADMIN_EMAILS.includes(normalized)) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    await connectDB();

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OtpModel.deleteMany({ email: normalized });
    await OtpModel.create({ email: normalized, code, expiresAt });

    // On Resend free plan, emails can only go to the account owner's address.
    // RESEND_TO_EMAIL overrides the recipient for this reason.
    const toEmail = process.env.RESEND_TO_EMAIL ?? email;
    console.log(`send-otp: sending to ${toEmail}`);

    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: "Printora <onboarding@resend.dev>",
      to: toEmail,
      subject: "Your Super Admin OTP – Printora",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#fff;">
          <h2 style="margin:0 0 8px;font-size:20px;">Super Admin Access</h2>
          <p style="color:#666;margin:0 0 24px;font-size:14px;">
            Use this one-time password to log in to the Printora Super Admin portal.
          </p>
          <div style="background:#f4f4f5;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px;">
            <span style="font-size:40px;font-weight:700;letter-spacing:12px;font-family:monospace;">${code}</span>
          </div>
          <p style="color:#999;font-size:12px;margin:0;">
            This OTP expires in 10 minutes. Never share it with anyone.
          </p>
        </div>
      `,
    });

    if (result.error) {
      console.error("send-otp Resend error:", result.error);
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    console.log(`send-otp: sent successfully, id=${result.data?.id}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("send-otp error:", err);
    return NextResponse.json({ error: (err as Error).message || "Failed to send OTP" }, { status: 500 });
  }
}
