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

/** Verify Firebase ID token and return the decoded token (or throw). */
export async function verifyToken(authHeader: string | null) {
  if (!authHeader?.startsWith("Bearer ")) throw new Error("Missing token");
  const token = authHeader.slice(7);
  return adminAuth().verifyIdToken(token);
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
