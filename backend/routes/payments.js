import { Router } from "express";
import { createPaymentOrder, getPaymentConfig, verifyPayment } from "../controllers/paymentsController.js";

const router = Router();
router.get("/config", getPaymentConfig);
router.post("/orders", createPaymentOrder);
router.post("/verify", verifyPayment);

export default router;
