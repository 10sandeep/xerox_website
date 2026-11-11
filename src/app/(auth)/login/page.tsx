import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo/metadata";
import { LoginPanel } from "@/components/auth/login-panel";

export const metadata: Metadata = privatePageMetadata("Log in", "Log in to Printora to place and track your print orders.", "/login");

export default function LoginPage() {
  return <LoginPanel />;
}
