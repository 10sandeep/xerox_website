"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/misc";
import { authService } from "@/lib/services/auth";
import { EmailLoginForm } from "./email-login-form";
import { GoogleSignInButton } from "./google-sign-in-button";

type Msg = { variant: "error" | "info" | "success"; text: string } | null;

export function LoginPanel() {
  const [msg, setMsg] = useState<Msg>(null);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-muted-foreground">Log in with your Google account or email to place and track print orders.</p>
      </div>

      {msg && <Alert variant={msg.variant}>{msg.text}</Alert>}

      <GoogleSignInButton onMessage={setMsg} text="Continue with Google" />

      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t-2 border-border" />
        </div>
        <span className="relative bg-bw px-3 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          or with email
        </span>
      </div>

      <EmailLoginForm onMessage={setMsg} />

      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-ink hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
