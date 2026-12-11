import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createCoupon, deleteCoupon, listCoupons } from "../controllers/couponController.js";

const router = Router();
router.get("/", listCoupons);
router.post("/", requireAuth, requireRole("admin"), createCoupon);
router.delete("/:code", requireAuth, requireRole("admin"), deleteCoupon);

export default router;
