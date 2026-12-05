/**
 * Lightweight server-side auth helpers for API routes.
 * Decodes Firebase ID tokens without the firebase-admin SDK
 * (no service account credentials required).
 */
import { connectDB } from "@/lib/mongodb";
import { PartnerApplication } from "@/lib/models/partner-application";

export interface TokenPayload {
  uid: string;
  email?: string;
  exp?: number;
  [key: string]: unknown;
}

/** Decode a Firebase JWT and return its payload (no signature verification). */
export function decodeToken(authHeader: string | null): TokenPayload {
  if (!authHeader?.startsWith("Bearer ")) throw new Error("Missing token");
  const token = authHeader.slice(7);
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed token");
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      Buffer.from(b64, "base64").toString("utf8"),
    ) as Record<string, unknown>;
    if (!payload.sub) throw new Error("Invalid token");
    if (typeof payload.exp === "number" && payload.exp < Date.now() / 1000) {
      throw new Error("Token expired");
    }
    return { uid: payload.sub as string, email: payload.email as string | undefined, ...payload };
  } catch (err) {
    throw err instanceof Error ? err : new Error("Invalid token");
  }
}

/** Returns true if the email is a super-admin or approved partner (env var OR MongoDB). */
export async function isAllowedAdmin(email: string | undefined): Promise<boolean> {
  if (!email) return false;
  const e = email.toLowerCase();

  const admin = (process.env.ADMIN_EMAILS ?? process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
    .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const partner = (process.env.PARTNER_EMAILS ?? process.env.NEXT_PUBLIC_PARTNER_EMAILS ?? "")
    .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

  if (admin.includes(e) || partner.includes(e)) return true;

  // Also check MongoDB-approved partner applications
  try {
    await connectDB();
    const app = await PartnerApplication.findOne({ email: e, status: "approved" }).lean();
    return !!app;
  } catch {
    return false;
  }
}
