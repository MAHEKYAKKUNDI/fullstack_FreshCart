import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  firebaseUid: { type: String, unique: true, sparse: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ["customer", "admin", "delivery"], default: "customer" },
  addresses: [{ label: { type: String, default: "Home" }, line: { type: String, required: true }, pin: { type: String, required: true } }],
  tokenVersion: { type: Number, default: 0 },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", userSchema);
