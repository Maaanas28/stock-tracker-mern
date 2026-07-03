import express from "express";
import {
  signup,
  login,
  logout,
  requestPasswordReset,
  resetPassword,
  getMe,
  changePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.get("/me", protect, getMe);
router.post("/change-password", protect, changePassword);

export default router;
