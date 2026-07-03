import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import Broker from "../models/Broker.js";
import PortfolioHistory from "../models/PortfolioHistory.js";

const signToken = (user) =>
  jwt.sign({ id: user._id, is_admin: user.is_admin }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

export const signup = async (req, res) => {
  try {
    const { name, email, password, brokerage_id } = req.body;

    if (!name || !email || !password || !brokerage_id) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const broker = await Broker.findById(brokerage_id);
    if (!broker) {
      return res.status(400).json({ message: "Invalid brokerage selected" });
    }

    const existing = await User.findOne({ $or: [{ name }, { email }] });
    if (existing) {
      return res.status(409).json({ message: "User already exists" });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const startingBalance = Number(process.env.STARTING_BALANCE) || 10000;

    const user = await User.create({
      name,
      email,
      password_hash,
      brokerage_id,
      balance: startingBalance,
    });

    broker.user_count += 1;
    await broker.save();

    // Seed 7 days of portfolio history
    const historyEntries = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      // Small fluctuation (±4%) around the starting balance
      const fluctuation = 1 + (Math.random() * 0.08 - 0.04);
      historyEntries.push({
        user_id: user._id,
        value: Math.round(startingBalance * fluctuation * 100) / 100,
        timestamp: date,
      });
    }
    // Make sure today's entry lands exactly on starting balance
    historyEntries[historyEntries.length - 1].value = startingBalance;
    await PortfolioHistory.insertMany(historyEntries);

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, balance: user.balance },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        balance: user.balance,
        is_admin: user.is_admin,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const logout = (req, res) => {
  // Stateless JWT: client discards token. Endpoint kept for parity.
  res.json({ message: "Logged out" });
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) {
      // Return a success-like response to prevent user enumeration
      return res.json({ message: "If that email exists, a reset token has been generated." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.reset_token = token;
    user.reset_token_expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    // Token returned directly (no email service) — displayed in the UI
    res.json({ token, message: "Reset token generated. Use it within 1 hour." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: "Token and new password are required" });
    }

    const user = await User.findOne({
      reset_token: token,
      reset_token_expires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    user.password_hash = await bcrypt.hash(newPassword, 10);
    user.reset_token = undefined;
    user.reset_token_expires = undefined;
    await user.save();

    res.json({ message: "Password reset successfully. You can now log in." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password_hash -reset_token -reset_token_expires")
      .populate("brokerage_id", "name");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both passwords are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }
    const user = await User.findById(req.user.id);
    const match = await bcrypt.compare(currentPassword, user.password_hash);
    if (!match) return res.status(401).json({ message: "Current password is incorrect" });
    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
