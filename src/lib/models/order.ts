import mongoose, { Schema } from "mongoose";
import type { OrderRecord } from "@/types/order";

const OrderSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: String,
    userEmail: String,
    createdAt: { type: String, required: true },
    status: { type: String, required: true, default: "placed" },
    statusHistory: { type: Schema.Types.Mixed, default: [] },
    items: { type: Schema.Types.Mixed, required: true },
    address: { type: Schema.Types.Mixed, required: true },
    paymentMethod: { type: String, required: true },
    paymentStatus: { type: String, required: true },
    total: { type: Number, required: true },
    itemsTotal: Number,
    deliveryFee: Number,
    platformFee: Number,
    estimatedDelivery: String,
    demo: { type: Boolean, default: false },
  },
  {
    // Store extra fields that might be added in future
    strict: false,
  },
);

// Index for fast per-user lookups and admin queries
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1 });

export type OrderDoc = OrderRecord & { userId?: string; userEmail?: string; itemsTotal?: number; deliveryFee?: number; platformFee?: number };

export const Order =
  (mongoose.models.Order as mongoose.Model<OrderDoc>) ??
  mongoose.model<OrderDoc>("Order", OrderSchema);
