import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb, isAdminOrPartner, verifyToken } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyToken(req.headers.get("authorization"));
    if (!isAdminOrPartner(decoded.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const listResult = await adminAuth().listUsers(1000);
    const db = adminDb();

    const users = await Promise.all(
      listResult.users.map(async (u) => {
        // Count orders for each user
        let orderCount = 0;
        let totalSpent = 0;
        try {
          const snap = await db.collection("orders").where("userId", "==", u.uid).get();
          orderCount = snap.size;
          totalSpent = snap.docs.reduce((s, d) => s + (d.data().total ?? 0), 0);
        } catch {}

        return {
          id: u.uid,
          email: u.email ?? "",
          displayName: u.displayName ?? "",
          photoURL: u.photoURL ?? null,
          createdAt: u.metadata.creationTime ?? "",
          lastSignIn: u.metadata.lastSignInTime ?? "",
          orderCount,
          totalSpent,
          disabled: u.disabled,
        };
      }),
    );

    // Sort by most recent signup
    users.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return NextResponse.json({ data: users });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    if (msg.includes("token") || msg.includes("Forbidden")) {
      return NextResponse.json({ error: msg }, { status: 401 });
    }
    console.error("Admin users error:", err);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
