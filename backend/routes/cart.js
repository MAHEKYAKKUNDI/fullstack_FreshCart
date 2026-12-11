import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { clearCart, getCart, saveCart } from "../controllers/cartController.js";

const router = Router();
router.use(requireAuth);
router.get("/", getCart);
router.put("/", saveCart);
router.delete("/", clearCart);

export default router;
