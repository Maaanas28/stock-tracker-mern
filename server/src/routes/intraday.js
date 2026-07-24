import express from "express";
import { protect } from "../middleware/auth.js";
import {
  tradeIntraday,
  getIntradayPositions,
  squareOffAllIntraday,
} from "../controllers/intradayController.js";

const router = express.Router();

router.post("/trade", protect, tradeIntraday);
router.get("/positions", protect, getIntradayPositions);
router.post("/square-off-all", protect, squareOffAllIntraday);

export default router;
