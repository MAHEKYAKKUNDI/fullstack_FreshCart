import Category from "../models/Category.js";
import Product from "../models/Product.js";

const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function listCategories(_req, res) {
  try { return res.json(await Category.find().sort({ name: 1 }).lean()); }
  catch { return res.status(500).json({ message: "Unable to load categories." }); }
}

export async function createCategory(req, res) {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const image = typeof req.body.image === "string" ? req.body.image.trim() : "";
  if (!name || !image) return res.status(400).json({ message: "Category name and image are required." });
  try { return res.status(201).json(await Category.create({ name, slug: slugify(name), image, note: String(req.body.note || "") })); }
  catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({ message: error.code === 11000 ? "That category already exists." : "Unable to add category." });
  }
}

export async function deleteCategory(req, res) {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) return res.status(404).json({ message: "Category not found." });
  if (await Product.exists({ category: category.name })) return res.status(409).json({ message: "Move or remove this category's products before deleting it." });
  await category.deleteOne();
  return res.json({ message: "Category removed." });
}
