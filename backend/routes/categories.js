import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createCategory, deleteCategory, listCategories } from "../controllers/categoryController.js";

const router = Router();
router.get("/", listCategories);
router.post("/", requireAuth, requireRole("admin"), createCategory);
router.delete("/:slug", requireAuth, requireRole("admin"), deleteCategory);

export default router;
