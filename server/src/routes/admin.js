import express from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import {
  getDashboard,
  deleteUser,
  resetPassword,
  addStock,
  deleteStock,
} from "../controllers/adminController.js";
import { updatePrices } from "../controllers/priceController.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/dashboard", getDashboard);
router.delete("/users/:id", deleteUser);
router.post("/users/:id/reset-password", resetPassword);
router.post("/stocks", addStock);
router.delete("/stocks/:ticker", deleteStock);
router.post("/update-prices", updatePrices);

export default router;
