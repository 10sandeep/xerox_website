import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { PartnerApplication, toSlug } from "@/lib/models/partner-application";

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

    // Generate a unique slug from shop name
    let baseSlug = toSlug(shopName);
    if (!baseSlug) baseSlug = toSlug(email.split("@")[0]);
    let shopSlug = baseSlug;
    let counter = 1;
    while (await PartnerApplication.findOne({ shopSlug }).lean()) {
      shopSlug = `${baseSlug}-${counter++}`;
    }

    await PartnerApplication.create({ name, shopName, shopSlug, email, phone });

    // Notify super admin via email
    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.RESEND_TO_EMAIL ?? process.env.ADMIN_NOTIFY_EMAIL;
    if (resendKey && adminEmail) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: "Printora <onboarding@resend.dev>",
            to: [adminEmail],
            subject: "New Partner Application — Printora",
            html: `
              <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
                <h2 style="margin:0 0 8px;font-size:20px;">New Partner Application 🎉</h2>
                <p style="margin:0 0 20px;color:#6b7280;font-size:14px;">A new partner has submitted a registration request on Printora.</p>
                <table style="width:100%;border-collapse:collapse;font-size:14px;">
                  <tr><td style="padding:8px 0;color:#6b7280;width:110px;">Name</td><td style="padding:8px 0;font-weight:600;">${name}</td></tr>
                  <tr><td style="padding:8px 0;color:#6b7280;">Shop Name</td><td style="padding:8px 0;font-weight:600;">${shopName}</td></tr>
                  <tr><td style="padding:8px 0;color:#6b7280;">Email</td><td style="padding:8px 0;">${email}</td></tr>
                  ${phone ? `<tr><td style="padding:8px 0;color:#6b7280;">Phone</td><td style="padding:8px 0;">${phone}</td></tr>` : ""}
                  <tr><td style="padding:8px 0;color:#6b7280;">Applied</td><td style="padding:8px 0;">${new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td></tr>
                </table>
                <a href="https://printora.vercel.app/superadmin" style="display:inline-block;margin-top:20px;padding:10px 20px;background:#6366f1;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">
                  Review in Superadmin →
                </a>
              </div>
            `,
          }),
        });
      } catch {
        // Email failure should not block the application submission
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Partner apply error:", err);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}
