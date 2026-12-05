import mongoose from "mongoose";

export interface IPartnerApplication {
  _id: string;
  name: string;
  shopName: string;
  email: string;
  phone?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

const schema = new mongoose.Schema<IPartnerApplication>({
  name: { type: String, required: true },
  shopName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: String,
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdAt: { type: String, default: () => new Date().toISOString() },
  updatedAt: { type: String, default: () => new Date().toISOString() },
});

export const PartnerApplication =
  (mongoose.models.PartnerApplication as mongoose.Model<IPartnerApplication>) ||
  mongoose.model<IPartnerApplication>("PartnerApplication", schema);
