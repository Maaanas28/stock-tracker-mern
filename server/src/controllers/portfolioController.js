import Portfolio from "../models/Portfolio.js";
import Stock from "../models/Stock.js";
import User from "../models/User.js";
import PortfolioHistory from "../models/PortfolioHistory.js";
import Transaction from "../models/Transaction.js";

export const getPortfolio = async (req, res) => {
  try {
    const holdings = await Portfolio.find({ user_id: req.user.id });
    const user = await User.findById(req.user.id);

    let totalInvestment = 0;
    let currentValue = 0;

    const enriched = await Promise.all(
      holdings.map(async (h) => {
        const stock = await Stock.findOne({ ticker: h.stock_ticker });
        const currentPrice = stock ? stock.price : 0;
        const invested = h.quantity * h.avg_price;
        const value = h.quantity * currentPrice;

        totalInvestment += invested;
        currentValue += value;

        return {
          ticker: h.stock_ticker,
          quantity: h.quantity,
          avg_price: h.avg_price,
          current_price: currentPrice,
          invested,
          current_value: value,
          pnl: value - invested,
        };
      })
    );

    res.json({
      balance: user.balance,
      holdings: enriched,
      total_investment: totalInvestment,
      current_value: currentValue,
      total_pnl: currentValue - totalInvestment,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllocation = async (req, res) => {
  try {
    const holdings = await Portfolio.find({ user_id: req.user.id });

    let total = 0;
    const valued = await Promise.all(
      holdings.map(async (h) => {
        const stock = await Stock.findOne({ ticker: h.stock_ticker });
        const value = h.quantity * (stock ? stock.price : 0);
        total += value;
        return { ticker: h.stock_ticker, value };
      })
    );

    const allocation = valued.map((v) => ({
      ticker: v.ticker,
      percentage: total > 0 ? (v.value / total) * 100 : 0,
    }));

    res.json(allocation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addFunds = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const user = await User.findById(req.user.id);
    user.balance += amount;
    await user.save();

    res.json({ balance: user.balance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getHistory = async (req, res) => {
  try {
    const history = await PortfolioHistory.find({ user_id: req.user.id }).sort({ timestamp: 1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const claimQuizReward = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.balance = Math.round((user.balance + 1000) * 100) / 100;
    await user.save();

    await Transaction.create({
      user_id: user._id,
      stock_ticker: "REWARD.MF",
      type: "BUY",
      quantity: 1,
      price: 1000,
    });

    res.json({ message: "₹1,000 learning reward credited!", balance: user.balance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
