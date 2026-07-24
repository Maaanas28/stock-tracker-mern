import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getIPOs,
  getMyBids,
  placeBid,
  simulateAllotment,
} from "../controllers/iposController.js";

const router = express.Router();

router.get("/", protect, getIPOs);
router.get("/bids", protect, getMyBids);
router.post("/:id/bid", protect, placeBid);
router.post("/:id/simulate-allotment", protect, simulateAllotment);

export default router;
