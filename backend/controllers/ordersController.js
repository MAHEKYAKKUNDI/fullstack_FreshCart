import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import Coupon from "../models/Coupon.js";
import User from "../models/User.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function listOrders(req, res) {
  const filter = req.user.role === "admin" ? {} : req.user.role === "delivery"
    ? { deliveryPartner: req.user._id, status: { $in: ["confirmed", "packed", "picked_up", "out_for_delivery"] } }
    : { user: req.user._id };
  return res.json(await Order.find(filter).sort({ createdAt: -1 }).lean());
}

export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id).lean();
  if (!order || (req.user.role === "customer" && String(order.user) !== String(req.user._id))
    || (req.user.role === "delivery" && String(order.deliveryPartner) !== String(req.user._id))) return res.status(404).json({ message: "Order not found." });
  return res.json(order);
}

export async function createOrder(req, res) {
  try {
    const { customer = {}, items = [], paymentMethod, couponCode = "" } = req.body;
    const cleanCustomer = {
      name: String(customer.name || "").trim(), email: String(customer.email || "").trim().toLowerCase(),
      phone: String(customer.phone || "").trim(), address: String(customer.address || "").trim(), postalCode: String(customer.postalCode || "").trim(),
    };
    if (!cleanCustomer.name || !emailPattern.test(cleanCustomer.email) || !/^[+\d][\d\s()-]{7,18}$/.test(cleanCustomer.phone) || !cleanCustomer.address || !/^\d{6}$/.test(cleanCustomer.postalCode)) return res.status(400).json({ message: "Enter a valid name, email, phone, address, and 6-digit PIN code." });
    if (!Array.isArray(items) || !items.length || items.length > 50) return res.status(400).json({ message: "Add at least one product to your cart." });
    if (!["cod", "demo"].includes(paymentMethod)) return res.status(400).json({ message: "Choose Cash on Delivery or Demo Online Payment." });

    const quantities = new Map();
    for (const item of items) {
      const id = String(item.productId || "").trim();
      const quantity = Number(item.quantity);
      if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) return res.status(400).json({ message: "The cart contains an invalid product quantity." });
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
    const found = await Product.find({ id: { $in: [...quantities.keys()] } }).lean();
    const byId = new Map(found.map((product) => [product.id, product]));
    if (byId.size !== quantities.size) return res.status(400).json({ message: "A product in your cart is unavailable. Refresh the shop and try again." });
    const orderItems = [...quantities].map(([productId, quantity]) => ({ productId, name: byId.get(productId).name, quantity, unitPrice: byId.get(productId).price }));
    const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const code = String(couponCode).trim().toUpperCase();
    const coupon = code ? await Coupon.findOne({ code, active: true }).lean() : null;
    if (code && !coupon) return res.status(400).json({ message: "That coupon code is no longer available. Remove it and try again." });
    if (coupon && subtotal < coupon.min) return res.status(400).json({ message: `Add ₹${coupon.min - subtotal} more to use ${coupon.code}.` });
    const discount = coupon ? Math.min(subtotal, coupon.type === "percent" ? Math.round(subtotal * coupon.value / 100) : coupon.value) : 0;
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 25;
    const amount = Math.max(0, subtotal + deliveryFee - discount);
    const order = await Order.create({
      user: req.user?._id || null, customer: cleanCustomer, items: orderItems, subtotal, amount, deliveryFee, discount,
      paymentMethod, paymentStatus: paymentMethod === "demo" ? "paid" : "pending",
      status: paymentMethod === "demo" ? "confirmed" : "placed",
    });
    if (req.user) await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } }, { upsert: true });
    return res.status(201).json(order);
  } catch (error) {
    console.error("Order creation failed:", error.message);
    return res.status(500).json({ message: "We couldn't create your order. Please try again." });
  }
}

export async function assignDeliveryPartner(req, res) {
  const partnerId = req.body.deliveryPartnerId || null;
  if (partnerId) {
    if (!mongoose.isValidObjectId(partnerId)) return res.status(400).json({ message: "Choose a valid delivery partner account." });
    const partner = await User.findOne({ _id: partnerId, role: "delivery" }).select("_id").lean();
    if (!partner) return res.status(400).json({ message: "Choose an active delivery partner account." });
  }
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (!["placed", "confirmed", "packed"].includes(order.status)) return res.status(409).json({ message: "Delivery partners can only be assigned before pickup." });
  order.deliveryPartner = partnerId;
  await order.save();
  return res.json(order);
}

export async function updateOrderStatus(req, res) {
  const allowed = ["placed", "confirmed", "packed", "picked_up", "out_for_delivery", "delivered", "cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Choose a valid order status." });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (req.user.role === "delivery") {
    if (String(order.deliveryPartner) !== String(req.user._id)) return res.status(404).json({ message: "Order not found." });
    const nextByCurrentStatus = { confirmed: "picked_up", packed: "picked_up", picked_up: "out_for_delivery", out_for_delivery: "delivered" };
    if (nextByCurrentStatus[order.status] !== req.body.status) return res.status(409).json({ message: "This delivery status change is not available yet." });
  }
  order.status = req.body.status;
  await order.save();
  return res.json(order);
}

export async function cancelOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (!["placed", "confirmed"].includes(order.status)) return res.status(409).json({ message: "This order can no longer be cancelled." });
  order.status = "cancelled";
  await order.save();
  return res.json(order);
}
