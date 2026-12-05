"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { authService } from "@/lib/services/auth";
import { emailLoginSchema, type EmailLoginValues } from "@/lib/validation/schemas";

export function PasswordInput(props: React.ComponentProps<typeof Input>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className="pr-11" />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground hover:text-foreground"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function EmailLoginForm({ onMessage }: { onMessage: (m: { variant: "error" | "info" | "success"; text: string } | null) => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/order";
  const [isSendingReset, setIsSendingReset] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<EmailLoginValues>({ resolver: zodResolver(emailLoginSchema) });

  const handleForgotPassword = async () => {
    const email = getValues("email");
    if (!email) {
      onMessage({ variant: "error", text: "Enter your email address first, then click Forgot password." });
      return;
    }
    setIsSendingReset(true);
    const { authService } = await import("@/lib/services/auth");
    const res = await authService.sendPasswordReset(email);
    setIsSendingReset(false);
    if (res.ok) {
      onMessage({ variant: "success", text: `Password reset link sent to ${email}. Check your inbox.` });
    } else {
      onMessage({ variant: "error", text: res.error });
    }
  };

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={handleSubmit(async (v) => {
        onMessage(null);
        const res = await authService.signInWithEmail(v.email, v.password);
        if (!res.ok) {
          onMessage({ variant: "error", text: res.error });
        } else {
          onMessage({ variant: "success", text: "Logged in successfully!" });
          router.push(next);
        }
      })}
    >
      <Field label="Email" htmlFor="login-email" error={errors.email?.message}>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@college.edu"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </Field>
      <Field
        label={
          <span className="flex w-full items-center justify-between">
            Password
            <button
              type="button"
              className="cursor-pointer text-[13px] font-medium text-ink hover:underline disabled:opacity-50"
              disabled={isSendingReset}
              onClick={handleForgotPassword}
            >
              {isSendingReset ? "Sending…" : "Forgot password?"}
            </button>
          </span>
        }
        htmlFor="login-password"
        error={errors.password?.message}
      >
        <PasswordInput id="login-password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" />} Log in
      </Button>
    </form>
  );
}
