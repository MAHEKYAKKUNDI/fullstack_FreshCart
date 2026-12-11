import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  quantity: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, required: true, min: 0 },
  rating: { type: Number, required: true, min: 0, max: 5 },
  image: { type: String, required: true },
  tag: { type: String, default: "" },
  description: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
