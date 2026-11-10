import { z } from "zod";

export const indianMobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^\+?91/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"));

export const phoneLoginSchema = z.object({ phone: indianMobile });
export type PhoneLoginValues = z.input<typeof phoneLoginSchema>;

export const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});
export type OtpValues = z.infer<typeof otpSchema>;

export const emailLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type EmailLoginValues = z.infer<typeof emailLoginSchema>;

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(80),
    email: z.string().trim().email("Enter a valid email address"),
    phone: indianMobile,
    college: z.string().trim().max(120).optional(),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Za-z]/, "Include a letter")
      .regex(/\d/, "Include a number"),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms to continue" }) }),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });
export type SignupValues = z.input<typeof signupSchema>;

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the recipient's name").max(80),
  phone: indianMobile,
  addressLine: z.string().trim().min(8, "Add flat / room, building and street").max(200),
  landmark: z.string().trim().max(100).optional(),
  locationType: z.enum(["college", "hostel", "home", "other"]),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  instructions: z.string().trim().max(200).optional(),
  lat: z.number({ required_error: "Pick your location on the map" }),
  lng: z.number({ required_error: "Pick your location on the map" }),
});
export type AddressFormValues = z.input<typeof addressSchema>;

export const trackSchema = z.object({
  orderId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(PR-[A-Z0-9]{6,10}|SAMPLE)$/, "Order IDs look like PR-7K3M9Q2A"),
});
export type TrackValues = z.input<typeof trackSchema>;
