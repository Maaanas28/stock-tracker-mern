import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getMutualFunds,
  getMutualFundById,
  investMutualFund,
  redeemMutualFund,
  getMFPortfolio,
  toggleSip,
  triggerSipsSimulation,
} from "../controllers/mutualFundsController.js";

const router = express.Router();

router.get("/", protect, getMutualFunds);
router.get("/portfolio", protect, getMFPortfolio);
router.get("/:id", protect, getMutualFundById);
router.post("/:id/invest", protect, investMutualFund);
router.post("/:id/redeem", protect, redeemMutualFund);
router.post("/sip/:id/toggle", protect, toggleSip);
router.post("/trigger-sips", protect, triggerSipsSimulation);

export default router;
