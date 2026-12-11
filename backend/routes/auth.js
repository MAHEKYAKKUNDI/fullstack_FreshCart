import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  addAddress,
  deleteAddress,
  forgotPassword,
  googleLogin,
  getMe,
  login,
  register,
  resetPassword,
  updateMe,
} from "../controllers/authController.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMe);
router.post("/me/addresses", requireAuth, addAddress);
router.delete("/me/addresses/:id", requireAuth, deleteAddress);

export default router;
