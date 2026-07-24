import mongoose from "mongoose";
import MutualFund from "../models/MutualFund.js";
import MutualFundHolding from "../models/MutualFundHolding.js";
import SIP from "../models/SIP.js";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import { runInTransaction } from "../utils/dbUtils.js";

const httpError = (status, message) => Object.assign(new Error(message), { status });

export const getMutualFunds = async (req, res) => {
  try {
    const funds = await MutualFund.find({}, { nav_history: 0 }); // omit history for list view efficiency
    res.json(funds);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMutualFundById = async (req, res) => {
  try {
    const fund = await MutualFund.findById(req.params.id);
    if (!fund) return res.status(404).json({ message: "Fund not found" });
    res.json(fund);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const investMutualFund = async (req, res) => {
  const { amount, type, frequency = "MONTHLY" } = req.body; // type: LUMPSUM / SIP

  if (!amount || amount <= 0 || !type) {
    return res.status(400).json({ message: "Invalid investment parameters" });
  }

  try {
    const result = await runInTransaction(mongoose, async (session) => {
      const fund = await MutualFund.findById(req.params.id).session(session);
      if (!fund) throw httpError(404, "Mutual fund not found");

      const user = await User.findById(req.user.id).session(session);
      if (!user) throw httpError(404, "User not found");

      const fundCode = fund.name.split(" ").map(w => w[0]).join("").toUpperCase() + ".MF";

      if (type === "LUMPSUM") {
        if (amount < fund.min_lumpsum_amount) {
          throw httpError(400, `Minimum lumpsum amount is ₹${fund.min_lumpsum_amount}`);
        }
        if (user.balance < amount) {
          throw httpError(400, "Insufficient balance");
        }

        user.balance = Math.round((user.balance - amount) * 100) / 100;
        const units = Math.round((amount / fund.nav) * 10000) / 10000; // 4 decimals

        let holding = await MutualFundHolding.findOne({ user_id: user._id, fund_id: fund._id }).session(session);
        if (holding) {
          holding.units = Math.round((holding.units + units) * 10000) / 10000;
          holding.invested_amount = Math.round((holding.invested_amount + amount) * 100) / 100;
          await holding.save({ session });
        } else {
          await MutualFundHolding.create(
            [{
              user_id: user._id,
              fund_id: fund._id,
              units,
              invested_amount: amount,
            }],
            { session }
          );
        }

        await Transaction.create(
          [{
            user_id: user._id,
            stock_ticker: fundCode,
            type: "BUY",
            quantity: units,
            price: fund.nav,
          }],
          { session }
        );

        await user.save({ session });
        return { balance: user.balance, message: "Lumpsum investment successful!" };
      } else if (type === "SIP") {
        if (amount < fund.min_sip_amount) {
          throw httpError(400, `Minimum SIP amount is ₹${fund.min_sip_amount}`);
        }
        if (user.balance < amount) {
          throw httpError(400, "Insufficient balance for first SIP installment");
        }

        // Deduct first installment immediately
        user.balance = Math.round((user.balance - amount) * 100) / 100;
        const units = Math.round((amount / fund.nav) * 10000) / 10000;

        let holding = await MutualFundHolding.findOne({ user_id: user._id, fund_id: fund._id }).session(session);
        if (holding) {
          holding.units = Math.round((holding.units + units) * 10000) / 10000;
          holding.invested_amount = Math.round((holding.invested_amount + amount) * 100) / 100;
          await holding.save({ session });
        } else {
          await MutualFundHolding.create(
            [{
              user_id: user._id,
              fund_id: fund._id,
              units,
              invested_amount: amount,
            }],
            { session }
          );
        }

        // Calculate next date (e.g. 30 days from now)
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + 30);

        await SIP.create(
          [{
            user_id: user._id,
            fund_id: fund._id,
            amount,
            frequency,
            next_date: nextDate,
            status: "ACTIVE",
          }],
          { session }
        );

        await Transaction.create(
          [{
            user_id: user._id,
            stock_ticker: fundCode,
            type: "BUY",
            quantity: units,
            price: fund.nav,
          }],
          { session }
        );

        await user.save({ session });
        return { balance: user.balance, message: "SIP started successfully and first installment executed!" };
      } else {
        throw httpError(400, "Invalid investment type");
      }
    });

    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

export const redeemMutualFund = async (req, res) => {
  const { units } = req.body;

  if (!units || units <= 0) {
    return res.status(400).json({ message: "Invalid units to redeem" });
  }

  try {
    const balance = await runInTransaction(mongoose, async (session) => {
      const holding = await MutualFundHolding.findOne({
        user_id: req.user.id,
        fund_id: req.params.id,
      }).populate("fund_id").session(session);

      if (!holding || holding.units < units) {
        throw httpError(400, "Insufficient units in holding");
      }

      const fund = holding.fund_id;
      const proceeds = Math.round((units * fund.nav) * 100) / 100;
      const user = await User.findById(req.user.id).session(session);

      user.balance = Math.round((user.balance + proceeds) * 100) / 100;

      // Pro-rata decrease in invested_amount
      const fractionRedeemed = units / holding.units;
      holding.invested_amount = Math.round((holding.invested_amount * (1 - fractionRedeemed)) * 100) / 100;
      holding.units = Math.round((holding.units - units) * 10000) / 10000;

      if (holding.units === 0) {
        await MutualFundHolding.deleteOne({ _id: holding._id }).session(session);
      } else {
        await holding.save({ session });
      }

      const fundCode = fund.name.split(" ").map(w => w[0]).join("").toUpperCase() + ".MF";

      await Transaction.create(
        [{
          user_id: user._id,
          stock_ticker: fundCode,
          type: "SELL",
          quantity: units,
          price: fund.nav,
        }],
        { session }
      );

      await user.save({ session });
      return user.balance;
    });

    res.json({ message: "Redemption successful", balance });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

export const getMFPortfolio = async (req, res) => {
  try {
    const holdings = await MutualFundHolding.find({ user_id: req.user.id }).populate("fund_id");
    const sips = await SIP.find({ user_id: req.user.id }).populate("fund_id");

    let totalInvested = 0;
    let totalValue = 0;

    const formattedHoldings = holdings.map((h) => {
      const fund = h.fund_id;
      if (!fund) return null;

      const currentVal = Math.round((h.units * fund.nav) * 100) / 100;
      totalInvested += h.invested_amount;
      totalValue += currentVal;

      return {
        _id: h._id,
        fund_id: fund._id,
        name: fund.name,
        category: fund.category,
        risk_level: fund.risk_level,
        units: h.units,
        invested: h.invested_amount,
        current_value: currentVal,
        pnl: Math.round((currentVal - h.invested_amount) * 100) / 100,
        nav: fund.nav,
      };
    }).filter(Boolean);

    res.json({
      holdings: formattedHoldings,
      sips,
      totalInvested: Math.round(totalInvested * 100) / 100,
      totalValue: Math.round(totalValue * 100) / 100,
      totalPnl: Math.round((totalValue - totalInvested) * 100) / 100,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const toggleSip = async (req, res) => {
  const { status } = req.body; // PAUSED or ACTIVE
  if (!status || !["ACTIVE", "PAUSED", "COMPLETED"].includes(status)) {
    return res.status(400).json({ message: "Invalid SIP status" });
  }
  try {
    const sip = await SIP.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      { status },
      { new: true }
    );
    if (!sip) return res.status(404).json({ message: "SIP not found" });
    res.json({ message: `SIP updated to ${status}`, sip });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const triggerSipsSimulation = async (req, res) => {
  try {
    const result = await runInTransaction(mongoose, async (session) => {
      // Find all active due SIPs
      const activeSips = await SIP.find({
        status: "ACTIVE",
        next_date: { $lte: new Date() },
      }).populate("fund_id").session(session);

      let executionCount = 0;

      for (const sip of activeSips) {
        const user = await User.findById(sip.user_id).session(session);
        if (!user || user.balance < sip.amount) {
          // Pause SIP due to insufficient funds
          sip.status = "PAUSED";
          await sip.save({ session });
          continue;
        }

        const fund = sip.fund_id;
        user.balance = Math.round((user.balance - sip.amount) * 100) / 100;
        const units = Math.round((sip.amount / fund.nav) * 10000) / 10000;

        let holding = await MutualFundHolding.findOne({ user_id: user._id, fund_id: fund._id }).session(session);
        if (holding) {
          holding.units = Math.round((holding.units + units) * 10000) / 10000;
          holding.invested_amount = Math.round((holding.invested_amount + sip.amount) * 100) / 100;
          await holding.save({ session });
        } else {
          await MutualFundHolding.create(
            [{
              user_id: user._id,
              fund_id: fund._id,
              units,
              invested_amount: sip.amount,
            }],
            { session }
          );
        }

        const fundCode = fund.name.split(" ").map(w => w[0]).join("").toUpperCase() + ".MF";

        await Transaction.create(
          [{
            user_id: user._id,
            stock_ticker: fundCode,
            type: "BUY",
            quantity: units,
            price: fund.nav,
          }],
          { session }
        );

        // Advance next execution date
        const nextDate = new Date(sip.next_date);
        nextDate.setDate(nextDate.getDate() + 30);
        sip.next_date = nextDate;

        await sip.save({ session });
        await user.save({ session });
        executionCount++;
      }

      return { executionCount };
    });

    res.json({ message: `Triggered SIP executions: processed ${result.executionCount} SIPs.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
