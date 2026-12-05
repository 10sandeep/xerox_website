/**
 * Authentication service — Firebase Auth (no backend required).
 * Google, email/password all handled directly by Firebase SDK.
 */
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as fbSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import type { ServiceResult } from "./integrations";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  college?: string | null;
  role?: string;
}

const TOKEN_KEY = "printora_token";
const USER_KEY = "printora_user";

function toProfile(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  phoneNumber?: string | null;
}, extra?: Partial<UserProfile>): UserProfile {
  return {
    id: user.uid,
    fullName: extra?.fullName || user.displayName || user.email?.split("@")[0] || "User",
    email: user.email || "",
    phone: extra?.phone ?? user.phoneNumber ?? null,
    college: extra?.college ?? null,
    ...extra,
  };
}

function saveSession(token: string, user: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event("auth-changed"));
  } catch {}
}

function clearSession() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event("auth-changed"));
  } catch {}
}

// Keep localStorage in sync with Firebase auth state (handles page refresh, token expiry)
if (typeof window !== "undefined") {
  onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      const token = await firebaseUser.getIdToken();
      const existing = authService.getUser();
      saveSession(token, toProfile(firebaseUser, existing ?? undefined));
    } else {
      clearSession();
    }
  });
}

export const authService = {
  isConfigured: true,

  getToken(): string | null {
    if (typeof window === "undefined") return null;
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },

  getUser(): UserProfile | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch { return null; }
  },

  isSignedIn(): boolean {
    return !!(auth.currentUser || this.getToken());
  },

  async signInWithEmail(email: string, password: string): Promise<ServiceResult<{ userId: string; user: UserProfile }>> {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const token = await result.user.getIdToken();
      const user = toProfile(result.user);
      saveSession(token, user);
      return { ok: true, data: { userId: user.id, user } };
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      if (["auth/user-not-found", "auth/wrong-password", "auth/invalid-credential"].includes(err.code ?? "")) {
        return { ok: false, error: "Invalid email or password." };
      }
      return { ok: false, error: err.message || "Login failed." };
    }
  },

  async signUp(values: {
    fullName: string;
    email: string;
    phone: string;
    college?: string;
    password: string;
  }): Promise<ServiceResult<{ userId: string; needsVerification: boolean; user: UserProfile }>> {
    try {
      const result = await createUserWithEmailAndPassword(auth, values.email, values.password);
      await updateProfile(result.user, { displayName: values.fullName });
      const token = await result.user.getIdToken();
      const user: UserProfile = {
        id: result.user.uid,
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        college: values.college,
      };
      saveSession(token, user);
      return { ok: true, data: { userId: user.id, needsVerification: false, user } };
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      if (err.code === "auth/email-already-in-use") {
        return { ok: false, error: "An account with this email already exists." };
      }
      if (err.code === "auth/weak-password") {
        return { ok: false, error: "Password must be at least 6 characters." };
      }
      return { ok: false, error: err.message || "Sign-up failed." };
    }
  },

  async signInWithGoogle(): Promise<ServiceResult<{ userId: string; user: UserProfile }>> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const user = toProfile(result.user);
      saveSession(token, user);
      return { ok: true, data: { userId: user.id, user } };
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      if (err.code === "auth/popup-closed-by-user") {
        return { ok: false, error: "Sign-in cancelled." };
      }
      return { ok: false, error: err.message || "Google sign-in failed." };
    }
  },

  async signOut(): Promise<void> {
    clearSession();
    try { await fbSignOut(auth); } catch {}
  },

  async sendPasswordReset(email: string): Promise<ServiceResult<null>> {
    try {
      await sendPasswordResetEmail(auth, email);
      return { ok: true, data: null };
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      if (err.code === "auth/user-not-found") {
        return { ok: false, error: "No account found with this email." };
      }
      return { ok: false, error: err.message || "Failed to send reset email." };
    }
  },
};
