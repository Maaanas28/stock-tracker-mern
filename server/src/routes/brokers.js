import express from "express";
import { getBrokers } from "../controllers/brokerController.js";

const router = express.Router();

// Public — needed by the signup page before a user is authenticated
router.get("/", getBrokers);

export default router;
