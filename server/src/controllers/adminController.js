import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Broker from "../models/Broker.js";
import Stock from "../models/Stock.js";

export const getDashboard = async (req, res) => {
  try {
    const users = await User.find().select("-password_hash");
    const brokers = await Broker.find();
    const stocks = await Stock.find();
    res.json({ users, brokers, stocks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ message: "New password required" });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password reset" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addStock = async (req, res) => {
  try {
    const { ticker, name, price, high_52, low_52 } = req.body;
    if (!ticker || !name || price === undefined) {
      return res.status(400).json({ message: "ticker, name, price are required" });
    }

    const existing = await Stock.findOne({ ticker: ticker.toUpperCase() });
    if (existing) return res.status(409).json({ message: "Stock already exists" });

    const stock = await Stock.create({
      ticker: ticker.toUpperCase(),
      name,
      price,
      high_52: high_52 ?? price,
      low_52: low_52 ?? price,
    });

    res.status(201).json(stock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findOneAndDelete({ ticker: req.params.ticker.toUpperCase() });
    if (!stock) return res.status(404).json({ message: "Stock not found" });
    res.json({ message: "Stock deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
