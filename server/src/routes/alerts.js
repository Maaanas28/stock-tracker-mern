import express from "express";
import { protect } from "../middleware/auth.js";
import { createAlert, getAlerts, deleteAlert } from "../controllers/alertController.js";

const router = express.Router();

router.post("/", protect, createAlert);
router.get("/", protect, getAlerts);
router.delete("/:id", protect, deleteAlert);

export default router;
