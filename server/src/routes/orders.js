import express from "express";
import { protect } from "../middleware/auth.js";
import { placeLimitOrder, cancelOrder, getPendingOrders, getOrderHistory } from "../controllers/ordersController.js";

const router = express.Router();

router.post("/limit", protect, placeLimitOrder);
router.delete("/:id", protect, cancelOrder);
router.get("/pending", protect, getPendingOrders);
router.get("/history", protect, getOrderHistory);

export default router;
