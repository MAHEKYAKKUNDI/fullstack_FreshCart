import Coupon from "../models/Coupon.js";

export async function listCoupons(_req, res) {
  try { return res.json(await Coupon.find({ active: true }).select("-__v").lean()); }
  catch { return res.status(500).json({ message: "Unable to load offers." }); }
}

export async function createCoupon(req, res) {
  const code = String(req.body.code || "").trim().toUpperCase();
  const min = Number(req.body.min);
  const value = Number(req.body.value);
  const type = req.body.type;
  if (!/^[A-Z0-9_-]{3,24}$/.test(code) || !Number.isFinite(min) || min < 0 || !Number.isFinite(value) || value <= 0 || !["percent", "flat"].includes(type) || (type === "percent" && value > 100)) {
    return res.status(400).json({ message: "Enter a valid code, minimum spend, discount and type." });
  }
  try {
    return res.status(201).json(await Coupon.findOneAndUpdate(
      { code }, { $set: { code, min, value, type, description: String(req.body.description || ""), active: true } },
      { new: true, upsert: true, runValidators: true },
    ));
  } catch { return res.status(500).json({ message: "Unable to save this offer." }); }
}

export async function deleteCoupon(req, res) {
  const coupon = await Coupon.findOneAndUpdate({ code: req.params.code.toUpperCase() }, { active: false }, { new: true });
  return coupon ? res.json({ message: "Offer removed." }) : res.status(404).json({ message: "Offer not found." });
}
