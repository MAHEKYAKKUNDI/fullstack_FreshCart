import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getAdminStats, listDeliveryPartners } from "../controllers/adminController.js";

const router = Router();
router.get("/delivery-partners", requireAuth, requireRole("admin"), listDeliveryPartners);
router.get("/stats", requireAuth, requireRole("admin"), getAdminStats);

export default router;
