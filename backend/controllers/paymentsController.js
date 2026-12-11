import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const razorpayEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

export function getPaymentConfig(_req, res) {
  return res.json({ demoOnlineEnabled: true, razorpayEnabled: razorpayEnabled() });
}

export async function createPaymentOrder(req, res) {
  try {
    const { customer, items, paymentMethod } = req.body;
    if (!customer || !Array.isArray(items) || items.length === 0 || items.length > 50) return res.status(400).json({ message: "Enter delivery details and add at least one product to your cart." });
    const cleanCustomer = {
      name: typeof customer.name === "string" ? customer.name.trim() : "",
      email: typeof customer.email === "string" ? customer.email.trim().toLowerCase() : "",
      phone: typeof customer.phone === "string" ? customer.phone.trim() : "",
      address: typeof customer.address === "string" ? customer.address.trim() : "",
      postalCode: typeof customer.postalCode === "string" ? customer.postalCode.trim() : "",
    };
    if (!cleanCustomer.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanCustomer.email)
      || !/^[+\d][\d\s()-]{7,18}$/.test(cleanCustomer.phone)
      || !cleanCustomer.address || !/^\d{6}$/.test(cleanCustomer.postalCode)) {
      return res.status(400).json({ message: "Enter a valid name, email, phone, address, and 6-digit PIN code." });
    }
    if (!["cod", "demo", "razorpay"].includes(paymentMethod)) return res.status(400).json({ message: "Choose Cash on Delivery or a supported online payment method." });
    if (paymentMethod === "razorpay" && !razorpayEnabled()) return res.status(503).json({ message: "Online payments are not configured yet. Add Razorpay test keys to backend/.env or choose Cash on Delivery." });

    const quantities = new Map();
    for (const item of items) {
      const id = String(item.productId || "").trim();
      const quantity = Number(item.quantity);
      if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) return res.status(400).json({ message: "The cart contains an invalid product quantity." });
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
    const products = await Product.find({ id: { $in: [...quantities.keys()] } }).lean();
    const productById = new Map(products.map((product) => [product.id, product]));
    if (productById.size !== quantities.size) return res.status(400).json({ message: "A product in your cart is no longer available. Refresh the Shop page and try again." });
    const orderItems = [...quantities].map(([productId, quantity]) => {
      const product = productById.get(productId);
      return { productId, name: product.name, quantity, unitPrice: product.price };
    });
    const amountRupees = orderItems.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
    const order = new Order({
      customer: cleanCustomer, items: orderItems, amount: amountRupees, paymentMethod,
      paymentStatus: paymentMethod === "demo" ? "paid" : "pending",
      status: paymentMethod === "cod" ? "placed" : paymentMethod === "demo" ? "confirmed" : "payment_pending",
    });
    if (paymentMethod === "cod" || paymentMethod === "demo") {
      await order.save();
      return res.status(201).json({ orderId: order._id, paymentMethod, amount: amountRupees, currency: "INR", paymentStatus: order.paymentStatus, demo: paymentMethod === "demo" });
    }

    const receipt = `fm_${Date.now()}_${randomBytes(4).toString("hex")}`;
    const gatewayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Math.round(order.amount * 100), currency: "INR", receipt }),
    });
    const gatewayOrder = await gatewayResponse.json();
    if (!gatewayResponse.ok || !gatewayOrder.id) return res.status(502).json({ message: gatewayOrder.error?.description || "Unable to start online payment. Please try again or choose Cash on Delivery." });
    order.razorpayOrderId = gatewayOrder.id;
    await order.save();
    return res.status(201).json({
      orderId: order._id, razorpayOrderId: gatewayOrder.id, key: process.env.RAZORPAY_KEY_ID,
      amount: gatewayOrder.amount, currency: gatewayOrder.currency,
      customer: { name: cleanCustomer.name, email: cleanCustomer.email, contact: cleanCustomer.phone },
    });
  } catch (error) {
    console.error("Order creation failed:", error.message);
    return res.status(500).json({ message: "We couldn't create your order. Please try again." });
  }
}

export async function verifyPayment(req, res) {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return res.status(400).json({ message: "Payment verification details are incomplete." });
    const order = await Order.findById(orderId);
    if (!order || order.razorpayOrderId !== razorpay_order_id) return res.status(404).json({ message: "Order not found for this payment." });
    if (!razorpayEnabled()) return res.status(503).json({ message: "Payment verification is not configured." });
    const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest();
    const received = Buffer.from(razorpay_signature, "hex");
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      order.paymentStatus = "failed";
      await order.save();
      return res.status(400).json({ message: "Payment verification failed. Please contact support if you were charged." });
    }
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.status = "confirmed";
    await order.save();
    return res.json({ orderId: order._id, paymentStatus: order.paymentStatus, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error("Payment verification failed:", error.message);
    return res.status(500).json({ message: "Unable to verify payment. Please contact support before retrying." });
  }
}
