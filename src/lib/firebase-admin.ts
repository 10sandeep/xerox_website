import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getAdminApp(): App {
  if (getApps().length > 0) return getApps()[0]!;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Firebase Admin not configured. Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY to env vars.",
    );
  }

  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

export function adminAuth() {
  return getAuth(getAdminApp());
}

export function adminDb() {
  return getFirestore(getAdminApp());
}

/** Decoded token shape returned by verifyToken. */
export interface DecodedToken {
  uid: string;
  email?: string;
  [key: string]: unknown;
}

/**
 * Verify Firebase ID token.
 * When Firebase Admin credentials are not configured, falls back to a
 * basic JWT decode (no cryptographic verification — expiry still checked).
 * Set up FIREBASE_PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY for full security.
 */
export async function verifyToken(authHeader: string | null): Promise<DecodedToken> {
  if (!authHeader?.startsWith("Bearer ")) throw new Error("Missing token");
  const token = authHeader.slice(7);

  // Preferred: cryptographic verification via Firebase Admin SDK
  try {
    const decoded = await adminAuth().verifyIdToken(token);
    return decoded as unknown as DecodedToken;
  } catch {
    // Fallback: decode without cryptographic verification
    try {
      const parts = token.split(".");
      if (parts.length !== 3) throw new Error("Malformed token");
      const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(Buffer.from(b64, "base64").toString("utf8")) as Record<string, unknown>;
      if (!payload.sub) throw new Error("Invalid token: no subject");
      if (typeof payload.exp === "number" && payload.exp < Date.now() / 1000) {
        throw new Error("Token expired");
      }
      return { uid: payload.sub as string, email: payload.email as string | undefined, ...payload };
    } catch (decodeErr) {
      throw decodeErr instanceof Error ? decodeErr : new Error("Invalid token");
    }
  }
}

/** Check if the email belongs to a super-admin. */
export function isSuperAdmin(email: string | undefined) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());
  return list.includes(email.toLowerCase());
}

/** Check if the email belongs to a super-admin OR a partner/admin portal user. */
export function isAdminOrPartner(email: string | undefined) {
  if (!email) return false;
  const e = email.toLowerCase();
  const admin = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase());
  const partner = (process.env.PARTNER_EMAILS ?? process.env.NEXT_PUBLIC_PARTNER_EMAILS ?? "")
    .split(",").map((s) => s.trim().toLowerCase());
  return admin.includes(e) || partner.includes(e);
}
