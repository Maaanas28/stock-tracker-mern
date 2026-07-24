import mongoose from "mongoose";
import IPO from "../models/IPO.js";
import IPOBid from "../models/IPOBid.js";
import User from "../models/User.js";
import Portfolio from "../models/Portfolio.js";
import Stock from "../models/Stock.js";
import Transaction from "../models/Transaction.js";
import { runInTransaction } from "../utils/dbUtils.js";

const httpError = (status, message) => Object.assign(new Error(message), { status });

export const getIPOs = async (req, res) => {
  try {
    const listings = await IPO.find({});
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMyBids = async (req, res) => {
  try {
    const bids = await IPOBid.find({ user_id: req.user.id }).populate("ipo_id");
    res.json(bids);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const placeBid = async (req, res) => {
  const { bidPrice, lots } = req.body;

  if (!bidPrice || !lots || lots <= 0) {
    return res.status(400).json({ message: "Invalid bidding parameters" });
  }

  try {
    const result = await runInTransaction(mongoose, async (session) => {
      const ipo = await IPO.findById(req.params.id).session(session);
      if (!ipo) throw httpError(404, "IPO listing not found");

      if (ipo.status !== "OPEN") {
        throw httpError(400, "Bidding is closed for this IPO");
      }

      if (bidPrice < ipo.min_bid_price || bidPrice > ipo.max_bid_price) {
        throw httpError(400, `Bid price must be within the band ₹${ipo.min_bid_price} - ₹${ipo.max_bid_price}`);
      }

      const totalShares = lots * ipo.lot_size;
      const totalAmount = Math.round((bidPrice * totalShares) * 100) / 100;

      const user = await User.findById(req.user.id).session(session);
      if (!user) throw httpError(404, "User not found");

      if (user.balance < totalAmount) {
        throw httpError(400, `Insufficient funds. Required: ₹${totalAmount.toLocaleString("en-IN")}`);
      }

      // Check if user already bid
      const existingBid = await IPOBid.findOne({ user_id: user._id, ipo_id: ipo._id }).session(session);
      if (existingBid) {
        throw httpError(400, "You have already applied for this IPO");
      }

      user.balance = Math.round((user.balance - totalAmount) * 100) / 100;
      await user.save({ session });

      const bid = await IPOBid.create(
        [{
          user_id: user._id,
          ipo_id: ipo._id,
          bid_price: bidPrice,
          lots,
          total_amount: totalAmount,
          status: "APPLIED",
        }],
        { session }
      );

      return { balance: user.balance, bid: bid[0], message: "IPO Application submitted successfully!" };
    });

    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

export const simulateAllotment = async (req, res) => {
  try {
    const result = await runInTransaction(mongoose, async (session) => {
      const ipo = await IPO.findById(req.params.id).session(session);
      if (!ipo) throw httpError(404, "IPO not found");

      if (ipo.status === "LISTED") {
        throw httpError(400, "IPO is already listed");
      }

      const bids = await IPOBid.find({ ipo_id: ipo._id, status: "APPLIED" }).session(session);
      if (bids.length === 0) {
        ipo.status = "CLOSED";
        await ipo.save({ session });
        return { message: "No bids found. IPO status updated to CLOSED." };
      }

      let allottedCount = 0;
      let refundedCount = 0;

      for (const bid of bids) {
        const user = await User.findById(bid.user_id).session(session);
        if (!user) continue;

        // 60% chance of allotment
        const isAllotted = Math.random() < 0.6;
        const totalShares = bid.lots * ipo.lot_size;

        if (isAllotted) {
          bid.status = "ALLOTTED";
          await bid.save({ session });

          // Add to standard Portfolio
          const tickerName = ipo.ticker + ".NS";

          // Ensure the stock exists in the system so prices update
          let stock = await Stock.findOne({ ticker: tickerName }).session(session);
          if (!stock) {
            stock = await Stock.create(
              [{
                ticker: tickerName,
                name: ipo.company_name,
                price: bid.bid_price, // list at bid price
                high_52: bid.bid_price,
                low_52: bid.bid_price,
              }],
              { session }
            );
          }

          let portfolio = await Portfolio.findOne({ user_id: user._id, stock_ticker: tickerName }).session(session);
          if (portfolio) {
            const newQty = portfolio.quantity + totalShares;
            const newAvg = (portfolio.avg_price * portfolio.quantity + bid.bid_price * totalShares) / newQty;
            portfolio.quantity = newQty;
            portfolio.avg_price = Math.round(newAvg * 100) / 100;
            await portfolio.save({ session });
          } else {
            await Portfolio.create(
              [{
                user_id: user._id,
                stock_ticker: tickerName,
                quantity: totalShares,
                avg_price: bid.bid_price,
              }],
              { session }
            );
          }

          await Transaction.create(
            [{
              user_id: user._id,
              stock_ticker: tickerName,
              type: "BUY",
              quantity: totalShares,
              price: bid.bid_price,
            }],
            { session }
          );

          allottedCount++;
        } else {
          bid.status = "NOT_ALLOTTED";
          await bid.save({ session });

          // Refund blocked cash
          user.balance = Math.round((user.balance + bid.total_amount) * 100) / 100;
          await user.save({ session });

          refundedCount++;
        }
      }

      ipo.status = "LISTED";
      await ipo.save({ session });

      return { allottedCount, refundedCount };
    });

    res.json({
      message: "IPO Allotment Simulation complete!",
      details: result,
    });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};
