import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

export async function listDeliveryPartners(_req, res) {
  try {
    const partners = await User.find({ role: "delivery" }).select("name email").sort({ name: 1 }).lean();
    return res.json(partners.map(({ _id, name, email }) => ({ id: String(_id), name, email })));
  } catch (error) {
    console.error("Delivery partner list request failed:", error.message);
    return res.status(500).json({ message: "Unable to load delivery partners." });
  }
}

export async function getAdminStats(_req, res) {
  try {
    const [totalProducts, totalUsers, totalOrders, revenue] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: "customer" }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" }, $or: [{ paymentStatus: "paid" }, { status: "delivered" }] } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);
    return res.json({ totalProducts, totalUsers, totalOrders, totalRevenue: revenue[0]?.total || 0 });
  } catch (error) {
    console.error("Admin stats request failed:", error.message);
    return res.status(500).json({ message: "Unable to load dashboard totals." });
  }
}
