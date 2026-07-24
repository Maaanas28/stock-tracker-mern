import mongoose from "mongoose";
import Stock from "../models/Stock.js";
import IntradayPosition from "../models/IntradayPosition.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { runInTransaction } from "../utils/dbUtils.js";
import { isIntradayOpen, marketStatusMessage } from "../utils/marketHours.js";

const httpError = (status, message) => Object.assign(new Error(message), { status });

export const tradeIntraday = async (req, res) => {
  const { ticker, quantity, type, action } = req.body; // type: LONG/SHORT, action: BUY/SELL

  if (!ticker || !quantity || quantity <= 0 || !type || !action) {
    return res.status(400).json({ message: "Invalid trade parameters" });
  }

  if (!isIntradayOpen()) {
    return res.status(400).json({
      message: `❌ Intraday trading is closed. ${marketStatusMessage()} MIS (intraday) orders are accepted 09:15–15:15 IST, Monday to Friday only.`,
    });
  }

  const normalizedTicker = ticker.toUpperCase();
  const normalizedType = type.toUpperCase();
  const normalizedAction = action.toUpperCase();

  try {
    const updatedBalance = await runInTransaction(mongoose, async (session) => {
      const stock = await Stock.findOne({ ticker: normalizedTicker }).session(session);
      if (!stock) throw httpError(404, "Stock not found");

      const user = await User.findById(req.user.id).session(session);
      if (!user) throw httpError(404, "User not found");

      const price = stock.price;
      const totalCost = price * quantity;
      const requiredMargin = Math.round((totalCost / 5) * 100) / 100; // 5x leverage

      let position = await IntradayPosition.findOne({
        user_id: user._id,
        stock_ticker: normalizedTicker,
        type: normalizedType,
      }).session(session);

      if (normalizedAction === "BUY") {
        if (normalizedType === "LONG") {
          // Entering/increasing Long
          if (user.balance < requiredMargin) {
            throw httpError(400, `Insufficient balance. Required margin: ₹${requiredMargin}`);
          }
          user.balance = Math.round((user.balance - requiredMargin) * 100) / 100;

          if (position) {
            const newQty = position.quantity + quantity;
            const newAvg = (position.avg_price * position.quantity + price * quantity) / newQty;
            position.quantity = newQty;
            position.avg_price = Math.round(newAvg * 100) / 100;
            position.margin_used = Math.round((position.margin_used + requiredMargin) * 100) / 100;
            await position.save({ session });
          } else {
            await IntradayPosition.create(
              [{
                user_id: user._id,
                stock_ticker: normalizedTicker,
                type: "LONG",
                quantity,
                avg_price: price,
                margin_used: requiredMargin,
              }],
              { session }
            );
          }
          await Transaction.create(
            [{
              user_id: user._id,
              stock_ticker: normalizedTicker,
              type: "BUY",
              quantity,
              price,
            }],
            { session }
          );
        } else {
          // Covering/closing Short (Buying to cover)
          if (!position || position.quantity < quantity) {
            throw httpError(400, "Insufficient short positions to cover");
          }

          const marginRefundPerShare = position.margin_used / position.quantity;
          const refundMargin = Math.round((marginRefundPerShare * quantity) * 100) / 100;
          const pnl = Math.round(((position.avg_price - price) * quantity) * 100) / 100; // Profit when price drops

          user.balance = Math.round((user.balance + refundMargin + pnl) * 100) / 100;

          position.quantity -= quantity;
          position.margin_used = Math.round((position.margin_used - refundMargin) * 100) / 100;

          if (position.quantity === 0) {
            await IntradayPosition.deleteOne({ _id: position._id }).session(session);
          } else {
            await position.save({ session });
          }

          await Transaction.create(
            [{
              user_id: user._id,
              stock_ticker: normalizedTicker,
              type: "BUY",
              quantity,
              price,
            }],
            { session }
          );
        }
      } else if (normalizedAction === "SELL") {
        if (normalizedType === "SHORT") {
          // Entering/increasing Short
          if (user.balance < requiredMargin) {
            throw httpError(400, `Insufficient balance. Required margin: ₹${requiredMargin}`);
          }
          user.balance = Math.round((user.balance - requiredMargin) * 100) / 100;

          if (position) {
            const newQty = position.quantity + quantity;
            const newAvg = (position.avg_price * position.quantity + price * quantity) / newQty;
            position.quantity = newQty;
            position.avg_price = Math.round(newAvg * 100) / 100;
            position.margin_used = Math.round((position.margin_used + requiredMargin) * 100) / 100;
            await position.save({ session });
          } else {
            await IntradayPosition.create(
              [{
                user_id: user._id,
                stock_ticker: normalizedTicker,
                type: "SHORT",
                quantity,
                avg_price: price,
                margin_used: requiredMargin,
              }],
              { session }
            );
          }
          await Transaction.create(
            [{
              user_id: user._id,
              stock_ticker: normalizedTicker,
              type: "SELL",
              quantity,
              price,
            }],
            { session }
          );
        } else {
          // Squaring off/closing Long (Selling to close)
          if (!position || position.quantity < quantity) {
            throw httpError(400, "Insufficient long positions to square off");
          }

          const marginRefundPerShare = position.margin_used / position.quantity;
          const refundMargin = Math.round((marginRefundPerShare * quantity) * 100) / 100;
          const pnl = Math.round(((price - position.avg_price) * quantity) * 100) / 100; // Profit when price rises

          user.balance = Math.round((user.balance + refundMargin + pnl) * 100) / 100;

          position.quantity -= quantity;
          position.margin_used = Math.round((position.margin_used - refundMargin) * 100) / 100;

          if (position.quantity === 0) {
            await IntradayPosition.deleteOne({ _id: position._id }).session(session);
          } else {
            await position.save({ session });
          }

          await Transaction.create(
            [{
              user_id: user._id,
              stock_ticker: normalizedTicker,
              type: "SELL",
              quantity,
              price,
            }],
            { session }
          );
        }
      }

      await user.save({ session });
      return user.balance;
    });

    res.json({ message: "Intraday trade successful", balance: updatedBalance });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

export const getIntradayPositions = async (req, res) => {
  try {
    const positions = await IntradayPosition.find({ user_id: req.user.id });
    res.json(positions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const squareOffAllIntraday = async (req, res) => {
  try {
    const balance = await runInTransaction(mongoose, async (session) => {
      const user = await User.findById(req.user.id).session(session);
      if (!user) throw httpError(404, "User not found");

      const positions = await IntradayPosition.find({ user_id: user._id }).session(session);
      if (positions.length === 0) return user.balance;

      for (const pos of positions) {
        const stock = await Stock.findOne({ ticker: pos.stock_ticker }).session(session);
        if (!stock) continue;

        let pnl = 0;
        if (pos.type === "LONG") {
          pnl = (stock.price - pos.avg_price) * pos.quantity;
        } else {
          pnl = (pos.avg_price - stock.price) * pos.quantity;
        }

        user.balance += pos.margin_used + pnl;

        await Transaction.create(
          [{
            user_id: user._id,
            stock_ticker: pos.stock_ticker,
            type: pos.type === "LONG" ? "SELL" : "BUY",
            quantity: pos.quantity,
            price: stock.price,
          }],
          { session }
        );

        await IntradayPosition.deleteOne({ _id: pos._id }).session(session);
      }

      user.balance = Math.round(user.balance * 100) / 100;
      await user.save({ session });
      return user.balance;
    });

    res.json({ message: "All intraday positions squared off", balance });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};
