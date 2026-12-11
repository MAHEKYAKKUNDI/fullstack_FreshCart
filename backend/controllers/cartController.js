import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

export async function getCart(req, res) {
  const cart = await Cart.findOne({ user: req.user._id }).lean();
  const items = cart?.items || [];
  const products = await Product.find({ id: { $in: items.map((item) => item.productId) } }).lean();
  const byId = new Map(products.map((product) => [product.id, product]));
  return res.json(items.flatMap((item) => byId.has(item.productId) ? [{ productId: item.productId, quantity: item.quantity, product: byId.get(item.productId) }] : []));
}

export async function saveCart(req, res) {
  if (!Array.isArray(req.body.items) || req.body.items.length > 100) return res.status(400).json({ message: "Cart items must be a list." });
  const quantities = new Map();
  for (const item of req.body.items) {
    const productId = String(item.productId || "");
    const quantity = Number(item.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) return res.status(400).json({ message: "The cart contains an invalid product or quantity." });
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }
  if (quantities.size && await Product.countDocuments({ id: { $in: [...quantities.keys()] } }) !== quantities.size) return res.status(400).json({ message: "A product in the cart is unavailable." });
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $set: { items: [...quantities].map(([productId, quantity]) => ({ productId, quantity })) } },
    { new: true, upsert: true, runValidators: true },
  );
  return res.json(cart.items);
}

export async function clearCart(req, res) {
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } }, { upsert: true });
  return res.json({ message: "Cart cleared." });
}
