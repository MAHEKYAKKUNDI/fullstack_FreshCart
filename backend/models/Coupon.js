import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  min: { type: Number, required: true, min: 0 },
  value: { type: Number, required: true, min: 0 },
  type: { type: String, enum: ["percent", "flat"], required: true },
  description: { type: String, default: "" },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
