"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/misc";
import { authService } from "@/lib/services/auth";
import { otpSchema, phoneLoginSchema, type PhoneLoginValues } from "@/lib/validation/schemas";
import { OtpInput } from "./otp-input";

const RESEND_SECONDS = 30;

export function PhoneOtpForm({ onMessage }: { onMessage: (m: { variant: "error" | "info"; text: string } | null) => void }) {
  const [phone, setPhone] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [demoNotice, setDemoNotice] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PhoneLoginValues>({ resolver: zodResolver(phoneLoginSchema) });

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const send = async (p: string) => {
    onMessage(null);
    const res = await authService.sendOtp(p);
    if (!res.ok && !res.notConfigured) {
      onMessage({ variant: "error", text: res.error });
      return;
    }
    // When auth isn't configured we still show the OTP screen, but say clearly that no SMS was sent.
    setDemoNotice(!res.ok);
    setPhone(p);
    setOtp("");
    setOtpError(null);
    setResendIn(RESEND_SECONDS);
  };

  if (!phone) {
    return (
      <form
        noValidate
        className="grid gap-4"
        onSubmit={handleSubmit(async (v) => send(phoneLoginSchema.parse(v).phone))}
      >
        <Field label="Mobile number" htmlFor="login-phone" error={errors.phone?.message}>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-lg border-2 border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
              +91
            </span>
            <Input
              id="login-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              className="rounded-l-none"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} Send OTP
        </Button>
      </form>
    );
  }

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const parsed = otpSchema.safeParse({ otp });
        if (!parsed.success) {
          setOtpError(parsed.error.issues[0].message);
          return;
        }
        setOtpError(null);
        setVerifying(true);
        const res = await authService.verifyOtp(phone, otp);
        setVerifying(false);
        if (!res.ok) onMessage({ variant: "error", text: res.error });
        // TODO(supabase): on success, router.push(redirectTo ?? "/order")
      }}
    >
      <div>
        <button
          type="button"
          onClick={() => {
            setPhone(null);
            onMessage(null);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Change number
        </button>
        <p className="mt-3 text-sm text-muted-foreground">
          Enter the 6-digit code sent to <span className="font-semibold text-foreground">+91 {phone}</span>
        </p>
      </div>

      {demoNotice && (
        <Alert variant="warning" title="No SMS sent">
          Sign-in isn&apos;t connected yet (Supabase Auth), so no code was sent. This screen shows how verification will
          work.
        </Alert>
      )}

      <div className="grid gap-1.5">
        <OtpInput value={otp} onChange={setOtp} invalid={!!otpError} autoFocus />
        {otpError && (
          <p role="alert" className="text-[13px] text-destructive">
            {otpError}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={verifying}>
        {verifying && <Loader2 className="animate-spin" />} Verify &amp; continue
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Didn&apos;t get it?{" "}
        {resendIn > 0 ? (
          <span className="tabular-nums">Resend in {resendIn}s</span>
        ) : (
          <button type="button" className="cursor-pointer font-medium text-ink hover:underline" onClick={() => send(phone)}>
            Resend OTP
          </button>
        )}
      </p>
    </form>
  );
}
