import express from "express";
import { protect } from "../middleware/auth.js";
import { buyStock, sellStock, getTransactions } from "../controllers/transactionsController.js";

const router = express.Router();

router.post("/buy", protect, buyStock);
router.post("/sell", protect, sellStock);
router.get("/history", protect, getTransactions);

export default router;
