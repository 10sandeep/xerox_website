import type { Metadata } from "next";
import { Suspense } from "react";
import { privatePageMetadata } from "@/lib/seo/metadata";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = privatePageMetadata("Sign up", "Create a Printora account to place and track print orders.", "/signup");

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <SignupForm />
    </Suspense>
  );
}
