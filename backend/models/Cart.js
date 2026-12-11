import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  items: [{ productId: { type: String, required: true }, quantity: { type: Number, required: true, min: 1, max: 50 } }],
}, { timestamps: true });

export default mongoose.models.Cart || mongoose.model("Cart", cartSchema);
