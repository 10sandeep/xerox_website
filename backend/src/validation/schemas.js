/**
 * Zod validation schemas — mirrors the frontend schemas.
 */
const { z } = require("zod");

const indianMobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^\+?91/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"));

const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: indianMobile,
  college: z.string().trim().max(120).optional(),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Za-z]/, "Include a letter")
    .regex(/\d/, "Include a number"),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: indianMobile,
  addressLine: z.string().trim().min(8).max(200),
  landmark: z.string().trim().max(100).optional(),
  locationType: z.enum(["college", "hostel", "home", "other"]),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  instructions: z.string().trim().max(200).optional(),
  lat: z.number(),
  lng: z.number(),
});

const documentOptionsSchema = z.object({
  type: z.literal("document"),
  colorMode: z.enum(["bw", "color"]),
  sides: z.enum(["single", "double"]),
  paperSize: z.enum(["A4", "A3"]),
  copies: z.number().int().min(1).max(100),
  pageRange: z.string().default(""),
  binding: z.enum(["none", "staple", "spiral", "hard"]),
  editing: z.boolean().optional(),
});

const photoOptionsSchema = z.object({
  type: z.literal("photo"),
  photoSize: z.enum(["passport", "4x6", "5x7", "A4"]),
  finish: z.enum(["glossy", "matte"]),
  copies: z.number().int().min(1).max(100),
});

const printOptionsSchema = z.discriminatedUnion("type", [
  documentOptionsSchema,
  photoOptionsSchema,
]);

const orderItemSchema = z.object({
  fileName: z.string().min(1),
  fileKind: z.enum(["pdf", "docx", "ppt", "image"]),
  filePath: z.string().optional(),
  pages: z.number().int().min(0),
  options: printOptionsSchema,
  price: z.number().int().min(0),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "Add at least one file"),
  address: addressSchema,
  paymentMethod: z.enum(["upi", "card", "netbanking", "cod"]),
  itemsTotal: z.number().int().min(0),
  deliveryFee: z.number().int().min(0),
  platformFee: z.number().int().min(0),
  total: z.number().int().min(1),
});

const updateStatusSchema = z.object({
  status: z.enum([
    "placed", "accepted", "printing", "printed",
    "out_for_delivery", "delivered", "cancelled",
  ]),
});

module.exports = {
  signupSchema,
  loginSchema,
  addressSchema,
  printOptionsSchema,
  orderItemSchema,
  createOrderSchema,
  updateStatusSchema,
};
