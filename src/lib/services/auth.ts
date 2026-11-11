/**
 * Authentication service.
 *
 * TODO(supabase): install `@supabase/supabase-js` + `@supabase/ssr`, create a
 * browser client in `lib/supabase/client.ts`, then implement:
 *   sendOtp       -> supabase.auth.signInWithOtp({ phone: `+91${phone}` })
 *   verifyOtp     -> supabase.auth.verifyOtp({ phone, token, type: "sms" })
 *   signInEmail   -> supabase.auth.signInWithPassword({ email, password })
 *   signUp        -> supabase.auth.signUp({ email, password, phone, options: { data: { full_name, college } } })
 *   signInGoogle  -> supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } })
 */
import { integrations, notConfigured, type ServiceResult } from "./integrations";

const SERVICE = "Sign-in (Supabase Auth)";

export const authService = {
  isConfigured: integrations.supabase,

  /** TODO(supabase): return true when supabase.auth has a session (keep a cached copy for sync checks). */
  isSignedIn(): boolean {
    return false;
  },

  async sendOtp(_phone: string): Promise<ServiceResult<{ expiresInSec: number }>> {
    if (!integrations.supabase) return notConfigured(SERVICE);
    throw new Error("TODO: implement with Supabase");
  },

  async verifyOtp(_phone: string, _otp: string): Promise<ServiceResult<{ userId: string }>> {
    if (!integrations.supabase) return notConfigured(SERVICE);
    throw new Error("TODO: implement with Supabase");
  },

  async signInWithEmail(_email: string, _password: string): Promise<ServiceResult<{ userId: string }>> {
    if (!integrations.supabase) return notConfigured(SERVICE);
    throw new Error("TODO: implement with Supabase");
  },

  async signUp(_values: {
    fullName: string;
    email: string;
    phone: string;
    college?: string;
    password: string;
  }): Promise<ServiceResult<{ userId: string; needsVerification: boolean }>> {
    if (!integrations.supabase) return notConfigured(SERVICE);
    throw new Error("TODO: implement with Supabase");
  },

  async signInWithGoogle(): Promise<ServiceResult<{ redirected: true }>> {
    if (!integrations.supabase) return notConfigured("Google sign-in (Supabase Auth)");
    throw new Error("TODO: implement with Supabase");
  },
};
