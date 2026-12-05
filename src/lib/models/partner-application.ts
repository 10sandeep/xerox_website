import mongoose from "mongoose";

export interface IPartnerApplication {
  _id: string;
  name: string;
  shopName: string;
  shopSlug: string;
  email: string;
  phone?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

function toSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const schema = new mongoose.Schema<IPartnerApplication>({
  name: { type: String, required: true },
  shopName: { type: String, required: true },
  shopSlug: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: String,
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdAt: { type: String, default: () => new Date().toISOString() },
  updatedAt: { type: String, default: () => new Date().toISOString() },
});

export { toSlug };

export const PartnerApplication =
  (mongoose.models.PartnerApplication as mongoose.Model<IPartnerApplication>) ||
  mongoose.model<IPartnerApplication>("PartnerApplication", schema);
