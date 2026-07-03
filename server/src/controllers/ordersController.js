import mongoose from "mongoose";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Portfolio from "../models/Portfolio.js";
import Stock from "../models/Stock.js";
import { runInTransaction } from "../utils/dbUtils.js";

export const placeLimitOrder = async (req, res) => {
  const { ticker, quantity, limitPrice, type } = req.body;

  if (!ticker || !quantity || quantity <= 0 || !limitPrice || limitPrice <= 0 || !["BUY", "SELL"].includes(type)) {
    return res.status(400).json({ message: "Invalid order parameters" });
  }

  try {
    const order = await runInTransaction(mongoose, async (session) => {
      const stock = await Stock.findOne({ ticker: ticker.toUpperCase() }).session(session);
      if (!stock) throw new Error("Stock not found");

      const user = await User.findById(req.user.id).session(session);
      if (!user) throw new Error("User not found");

      const cost = Math.round(limitPrice * quantity * 100) / 100;

      if (type === "BUY") {
        if (user.balance < cost) {
          throw new Error("Insufficient balance to place limit buy");
        }
        user.balance = Math.round((user.balance - cost) * 100) / 100;
        await user.save({ session });
      } else {
        // SELL
        const portfolio = await Portfolio.findOne({ user_id: user._id, stock_ticker: ticker.toUpperCase() }).session(session);
        if (!portfolio || portfolio.quantity < quantity) {
          throw new Error("Insufficient holdings to place limit sell");
        }
      }

      const created = await Order.create(
        [{
          user_id: user._id,
          stock_ticker: ticker.toUpperCase(),
          type,
          order_type: "LIMIT",
          quantity,
          limit_price: limitPrice,
          status: "PENDING",
        }],
        { session }
      );
      return { order: created[0], balance: user.balance };
    });

    res.status(201).json({ message: "Limit order placed", order: order.order, balance: order.balance });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const cancelOrder = async (req, res) => {
  const { id } = req.params;

  try {
    const order = await runInTransaction(mongoose, async (session) => {
      const ord = await Order.findOne({ _id: id, user_id: req.user.id }).session(session);
      if (!ord) throw new Error("Order not found");
      if (ord.status !== "PENDING") throw new Error("Only pending orders can be cancelled");

      const user = await User.findById(req.user.id).session(session);
      if (!user) throw new Error("User not found");

      if (ord.type === "BUY") {
        const refund = Math.round(ord.limit_price * ord.quantity * 100) / 100;
        user.balance = Math.round((user.balance + refund) * 100) / 100;
        await user.save({ session });
      }

      ord.status = "CANCELLED";
      await ord.save({ session });
      return { order: ord, balance: user.balance };
    });

    res.json({ message: "Order cancelled successfully", order: order.order, balance: order.balance });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getPendingOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user.id, status: "PENDING" }).sort({ created_at: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrderHistory = async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user.id }).sort({ created_at: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
