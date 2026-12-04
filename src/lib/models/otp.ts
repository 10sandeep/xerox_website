import mongoose from "mongoose";

interface IOtp {
  email: string;
  code: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

const otpSchema = new mongoose.Schema<IOtp>({
  email: { type: String, required: true, lowercase: true },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpModel =
  (mongoose.models.Otp as mongoose.Model<IOtp>) ||
  mongoose.model<IOtp>("Otp", otpSchema);
