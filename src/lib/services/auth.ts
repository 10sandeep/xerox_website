/**
 * Authentication service — connected to Express Backend + Firebase Google Login.
 */
import { signInWithPopup, signOut as fbSignOut } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { API_BASE, type ServiceResult } from "./integrations";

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

function saveSession(token: string, user: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event("auth-changed"));
  } catch (e) {
    console.error("Failed to save auth session:", e);
  }
}

function clearSession() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event("auth-changed"));
  } catch (e) {
    console.error("Failed to clear auth session:", e);
  }
}

export const authService = {
  isConfigured: true,

  getToken(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  getUser(): UserProfile | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  },

  isSignedIn(): boolean {
    return !!this.getToken();
  },

  async signInWithEmail(email: string, password: string): Promise<ServiceResult<{ userId: string; user: UserProfile }>> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        return { ok: false, error: json.error || "Login failed. Check your email and password." };
      }

      const { token, user } = json.data;
      saveSession(token, user);
      return { ok: true, data: { userId: user.id, user } };
    } catch (e) {
      return { ok: false, error: (e as Error).message || "Cannot connect to server. Is the backend running?" };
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
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        return { ok: false, error: json.error || "Sign-up failed." };
      }

      const { token, user } = json.data;
      saveSession(token, user);
      return { ok: true, data: { userId: user.id, needsVerification: false, user } };
    } catch (e) {
      return { ok: false, error: (e as Error).message || "Cannot connect to server. Is the backend running?" };
    }
  },

  async signInWithGoogle(): Promise<ServiceResult<{ userId: string; user: UserProfile }>> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      const res = await fetch(`${API_BASE}/api/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        return { ok: false, error: json.error || "Google sign-in verification failed." };
      }

      const { token, user } = json.data;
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
    try {
      await fbSignOut(auth);
    } catch {
      // Ignored
    }
  },
};
