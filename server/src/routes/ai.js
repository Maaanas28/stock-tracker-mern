import express from "express";
import { protect } from "../middleware/auth.js";
import { portfolioInsights, stockAnalysis, chat, financialCoach } from "../controllers/aiController.js";

const router = express.Router();
router.get("/portfolio-insights", protect, portfolioInsights);
router.post("/stock-analysis", protect, stockAnalysis);
router.post("/chat", protect, chat);
router.get("/financial-coach", protect, financialCoach);

export default router;
