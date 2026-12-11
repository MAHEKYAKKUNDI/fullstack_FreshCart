import { Router } from "express";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";
import {
  assignDeliveryPartner,
  cancelOrder,
  createOrder,
  getOrder,
  listOrders,
  updateOrderStatus,
} from "../controllers/ordersController.js";

const router = Router();
router.get("/", requireAuth, listOrders);
router.get("/:id", requireAuth, getOrder);
router.post("/", optionalAuth, createOrder);
router.patch("/:id/assignment", requireAuth, requireRole("admin"), assignDeliveryPartner);
router.patch("/:id/status", requireAuth, requireRole("admin", "delivery"), updateOrderStatus);
router.patch("/:id/cancel", requireAuth, cancelOrder);

export default router;
