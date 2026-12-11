import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
  },
  items: { type: [orderItemSchema], required: true },
  amount: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, default: 0, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  currency: { type: String, default: "INR" },
  paymentMethod: { type: String, enum: ["cod", "demo", "razorpay"], required: true },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
  status: { type: String, enum: ["placed", "payment_pending", "confirmed", "packed", "picked_up", "out_for_delivery", "delivered", "cancelled"], default: "placed" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  razorpayOrderId: { type: String, default: "" },
  razorpayPaymentId: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
