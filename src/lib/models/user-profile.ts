import mongoose, { Schema, model, models } from "mongoose";

const deliveryAddressSchema = new Schema(
  {
    fullName: { type: String, default: "" },
    phone: { type: String, default: "" },
    addressLine: { type: String, default: "" },
    landmark: { type: String, default: "" },
    locationType: { type: String, default: "hostel" },
    pincode: { type: String, default: "" },
    instructions: { type: String, default: "" },
    lat: { type: Number },
    lng: { type: Number },
  },
  { _id: false },
);

const userProfileSchema = new Schema(
  {
    uid: { type: String, required: true, unique: true },
    deliveryAddress: { type: deliveryAddressSchema, default: null },
  },
  { timestamps: true },
);

export const UserProfileModel =
  (models.UserProfile as mongoose.Model<mongoose.Document> | undefined) ??
  model("UserProfile", userProfileSchema);
