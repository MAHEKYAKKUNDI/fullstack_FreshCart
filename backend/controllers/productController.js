import Product from "../models/Product.js";

const escapeRegex = (value) => value.replace(/([\\^$|.*+?()[\]{}])/g, "\\$1");
const clean = (body) => ({
  id: String(body.id || "").trim(), name: String(body.name || "").trim(),
  category: String(body.category || "").trim(), quantity: String(body.quantity || "").trim(),
  price: Number(body.price), oldPrice: Number(body.oldPrice), rating: Number(body.rating || 4.5),
  image: String(body.image || "").trim(), tag: String(body.tag || ""), description: String(body.description || ""),
});
const valid = (product) => product.id && product.name && product.category && product.quantity && product.image
  && Number.isFinite(product.price) && product.price >= 0
  && Number.isFinite(product.oldPrice) && product.oldPrice >= product.price;

export async function listProducts(req, res) {
  try {
    const filter = {};
    if (req.query.category) filter.category = String(req.query.category);
    if (req.query.q) filter.name = { $regex: escapeRegex(String(req.query.q).slice(0, 80)), $options: "i" };
    return res.json(await Product.find(filter).sort({ name: 1 }).lean());
  } catch (error) {
    console.error("Product catalog request failed:", error.message);
    return res.status(500).json({ message: "Unable to load products right now." });
  }
}

export async function createProduct(req, res) {
  const product = clean(req.body);
  if (!valid(product)) return res.status(400).json({ message: "Provide a product ID, name, category, quantity, image, and valid prices." });
  try { return res.status(201).json(await Product.create(product)); }
  catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({ message: error.code === 11000 ? "That product ID already exists." : "Unable to add product." });
  }
}

export async function updateProduct(req, res) {
  const product = clean({ ...req.body, id: req.params.id });
  if (!valid(product)) return res.status(400).json({ message: "Provide a product name, category, quantity, image, and valid prices." });
  const updated = await Product.findOneAndUpdate({ id: req.params.id }, product, { new: true, runValidators: true });
  return updated ? res.json(updated) : res.status(404).json({ message: "Product not found." });
}

export async function deleteProduct(req, res) {
  const deleted = await Product.findOneAndDelete({ id: req.params.id });
  return deleted ? res.json({ message: "Product removed." }) : res.status(404).json({ message: "Product not found." });
}
