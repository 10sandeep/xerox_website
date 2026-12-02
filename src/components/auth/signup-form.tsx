"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/misc";
import { authService } from "@/lib/services/auth";
import { signupSchema, type SignupValues } from "@/lib/validation/schemas";
import { PasswordInput } from "./email-login-form";
import { GoogleSignInButton } from "./google-sign-in-button";

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/order";

  const [msg, setMsg] = useState<{ variant: "error" | "info" | "success"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema), mode: "onTouched" });

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-muted-foreground">Save addresses, reorder in one tap, and track every print.</p>
      </div>

      {msg && <Alert variant={msg.variant}>{msg.text}</Alert>}

      <GoogleSignInButton onMessage={setMsg} text="Sign up with Google" />

      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t-2 border-border" />
        </div>
        <span className="relative bg-bw px-3 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          or with email
        </span>
      </div>

      <form
        noValidate
        className="grid gap-4"
        onSubmit={handleSubmit(async (raw) => {
          setMsg(null);
          const v = signupSchema.parse(raw);
          const res = await authService.signUp({
            fullName: v.fullName,
            email: v.email,
            phone: v.phone,
            college: v.college,
            password: v.password,
          });
          if (!res.ok) {
            setMsg({ variant: "error", text: res.error });
          } else {
            setMsg({ variant: "success", text: "Account created! Taking you in..." });
            router.push(next);
          }
        })}
      >
        <Field label="Full name" htmlFor="su-name" error={errors.fullName?.message}>
          <Input id="su-name" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
        </Field>
        <Field label="Email" htmlFor="su-email" error={errors.email?.message}>
          <Input id="su-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Mobile number" htmlFor="su-phone" error={errors.phone?.message}>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-lg border-2 border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
              +91
            </span>
            <Input
              id="su-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              className="rounded-l-none"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
          </div>
        </Field>
        <Field label="College (optional)" htmlFor="su-college" error={errors.college?.message}>
          <Input id="su-college" autoComplete="organization" {...register("college")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="su-pass" error={errors.password?.message}>
            <PasswordInput id="su-pass" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
          </Field>
          <Field label="Confirm password" htmlFor="su-pass2" error={errors.confirmPassword?.message}>
            <PasswordInput
              id="su-pass2"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
          </Field>
        </div>
        <div className="grid gap-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" {...register("acceptTerms")} />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-medium text-ink hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-medium text-ink hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <FieldError>{errors.acceptTerms?.message}</FieldError>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} Create account
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ink hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
