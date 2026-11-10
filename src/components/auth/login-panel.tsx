"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, Smartphone } from "lucide-react";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { Alert } from "@/components/ui/misc";
import { authService } from "@/lib/services/auth";
import { EmailLoginForm } from "./email-login-form";
import { GoogleButton, OrDivider } from "./google-button";
import { PhoneOtpForm } from "./phone-otp-form";

type Msg = { variant: "error" | "info"; text: string } | null;

export function LoginPanel() {
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [msg, setMsg] = useState<Msg>(null);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-muted-foreground">Log in to place and track your print orders.</p>
      </div>

      {!authService.isConfigured && (
        <Alert variant="info">Demo mode: sign-in isn&apos;t connected yet. You can still place orders as a guest.</Alert>
      )}

      <GoogleButton onError={(text) => setMsg({ variant: "error", text })} />
      <OrDivider />

      <ChoiceGroup
        name="login-method"
        ariaLabel="Login method"
        size="sm"
        value={method}
        onChange={(m) => {
          setMethod(m);
          setMsg(null);
        }}
        options={[
          { value: "phone", label: "Mobile OTP", icon: <Smartphone className="size-4" /> },
          { value: "email", label: "Email", icon: <Mail className="size-4" /> },
        ]}
      />

      {msg && <Alert variant={msg.variant}>{msg.text}</Alert>}

      {method === "phone" ? <PhoneOtpForm onMessage={setMsg} /> : <EmailLoginForm onMessage={setMsg} />}

      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-ink hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
