import mongoose from "mongoose";
import Stock from "../models/Stock.js";
import Portfolio from "../models/Portfolio.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import PortfolioHistory from "../models/PortfolioHistory.js";
import { runInTransaction } from "../utils/dbUtils.js";
import { isMarketOpen, marketStatusMessage } from "../utils/marketHours.js";

const updatePortfolioHistory = async (userId, session) => {
  const user = await User.findById(userId).session(session);
  const holdings = await Portfolio.find({ user_id: userId }).session(session);

  let stocksValue = 0;
  for (const h of holdings) {
    const stock = await Stock.findOne({ ticker: h.stock_ticker }).session(session);
    if (stock) {
      stocksValue += h.quantity * stock.price;
    }
  }

  const totalValue = Math.round((user.balance + stocksValue) * 100) / 100;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  await PortfolioHistory.findOneAndUpdate(
    {
      user_id: userId,
      timestamp: { $gte: todayStart, $lte: todayEnd },
    },
    {
      user_id: userId,
      value: totalValue,
      timestamp: new Date(),
    },
    { upsert: true, session }
  );
};

const httpError = (status, message) => Object.assign(new Error(message), { status });

export const buyStock = async (req, res) => {
  const { ticker, quantity } = req.body;

  if (!ticker || !quantity || quantity <= 0) {
    return res.status(400).json({ message: "Invalid ticker or quantity" });
  }

  if (!isMarketOpen()) {
    return res.status(400).json({
      message: `❌ Market is closed. ${marketStatusMessage()} Delivery orders can only be placed between 09:15 and 15:30 IST, Monday to Friday.`,
    });
  }

  try {
    const updatedBalance = await runInTransaction(mongoose, async (session) => {
      const stock = await Stock.findOne({ ticker: ticker.toUpperCase() }).session(session);
      if (!stock) throw httpError(404, "Stock not found");

      const cost = Math.round(stock.price * quantity * 100) / 100;
      const user = await User.findById(req.user.id).session(session);
      if (!user) throw httpError(404, "User not found");

      if (user.balance < cost) {
        throw httpError(400, "Insufficient balance");
      }

      user.balance = Math.round((user.balance - cost) * 100) / 100;
      await user.save({ session });

      const portfolio = await Portfolio.findOne({
        user_id: user._id,
        stock_ticker: stock.ticker,
      }).session(session);

      if (portfolio) {
        const newQuantity = portfolio.quantity + quantity;
        const newAvgPrice =
          (portfolio.avg_price * portfolio.quantity + stock.price * quantity) / newQuantity;
        portfolio.quantity = newQuantity;
        portfolio.avg_price = Math.round(newAvgPrice * 100) / 100;
        await portfolio.save({ session });
      } else {
        await Portfolio.create(
          [{
            user_id: user._id,
            stock_ticker: stock.ticker,
            quantity,
            avg_price: stock.price,
          }],
          { session }
        );
      }

      await Transaction.create(
        [{
          user_id: user._id,
          stock_ticker: stock.ticker,
          type: "BUY",
          quantity,
          price: stock.price,
        }],
        { session }
      );

      await updatePortfolioHistory(user._id, session);
      return user.balance;
    });

    res.json({ message: "Buy successful", balance: updatedBalance });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

export const sellStock = async (req, res) => {
  const { ticker, quantity } = req.body;

  if (!ticker || !quantity || quantity <= 0) {
    return res.status(400).json({ message: "Invalid ticker or quantity" });
  }

  if (!isMarketOpen()) {
    return res.status(400).json({
      message: `❌ Market is closed. ${marketStatusMessage()} Delivery sells can only be placed between 09:15 and 15:30 IST, Monday to Friday.`,
    });
  }

  try {
    const updatedBalance = await runInTransaction(mongoose, async (session) => {
      const stock = await Stock.findOne({ ticker: ticker.toUpperCase() }).session(session);
      if (!stock) throw httpError(404, "Stock not found");

      const portfolio = await Portfolio.findOne({
        user_id: req.user.id,
        stock_ticker: stock.ticker,
      }).session(session);

      if (!portfolio || portfolio.quantity < quantity) {
        throw httpError(400, "Insufficient holdings");
      }

      const proceeds = Math.round(stock.price * quantity * 100) / 100;
      const user = await User.findById(req.user.id).session(session);
      if (!user) throw httpError(404, "User not found");

      user.balance = Math.round((user.balance + proceeds) * 100) / 100;
      await user.save({ session });

      portfolio.quantity -= quantity;
      if (portfolio.quantity === 0) {
        await Portfolio.deleteOne({ _id: portfolio._id }).session(session);
      } else {
        await portfolio.save({ session });
      }

      await Transaction.create(
        [{
          user_id: user._id,
          stock_ticker: stock.ticker,
          type: "SELL",
          quantity,
          price: stock.price,
        }],
        { session }
      );

      await updatePortfolioHistory(user._id, session);
      return user.balance;
    });

    res.json({ message: "Sell successful", balance: updatedBalance });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user_id: req.user.id }).sort({
      timestamp: -1,
    });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
