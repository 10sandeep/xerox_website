import type { Metadata } from "next";
import { Suspense } from "react";
import { privatePageMetadata } from "@/lib/seo/metadata";
import { LoginPanel } from "@/components/auth/login-panel";

export const metadata: Metadata = privatePageMetadata("Log in", "Log in to Printora to place and track your print orders.", "/login");

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <LoginPanel />
    </Suspense>
  );
}
