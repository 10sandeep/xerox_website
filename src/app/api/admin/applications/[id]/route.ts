import { NextRequest, NextResponse } from "next/server";
import { decodeToken, isAllowedAdmin } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import { PartnerApplication } from "@/lib/models/partner-application";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

function isSuperAdmin(email: string | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const decoded = decodeToken(req.headers.get("authorization"));
    if (!await isAllowedAdmin(decoded.email) || !isSuperAdmin(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body as { status?: string };

    if (!["approved", "rejected", "pending"].includes(status ?? "")) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await connectDB();
    const app = await PartnerApplication.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date().toISOString() },
      { new: true },
    ).lean();

    if (!app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    return NextResponse.json({ data: app });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden") || msg.includes("Missing")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    console.error("Application update error:", err);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}
