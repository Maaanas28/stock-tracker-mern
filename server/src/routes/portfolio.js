import express from "express";
import { protect } from "../middleware/auth.js";
import { getPortfolio, getAllocation, addFunds, getHistory, claimQuizReward } from "../controllers/portfolioController.js";

const router = express.Router();

router.get("/", protect, getPortfolio);
router.get("/history", protect, getHistory);
router.get("/allocation", protect, getAllocation);
router.post("/add-funds", protect, addFunds);
router.post("/quiz-reward", protect, claimQuizReward);

export default router;
