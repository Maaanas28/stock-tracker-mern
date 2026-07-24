import mongoose from "mongoose";

const mutualFundSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true }, // Equity, Debt, Hybrid, Index, etc.
    risk_level: { type: String, required: true }, // Low, Moderate, High, Very High
    nav: { type: Number, required: true },
    returns_1y: { type: Number, default: 0 },
    returns_3y: { type: Number, default: 0 },
    returns_5y: { type: Number, default: 0 },
    min_sip_amount: { type: Number, default: 500 },
    min_lumpsum_amount: { type: Number, default: 1000 },
    expense_ratio: { type: Number, default: 0 }, // e.g., 0.75%
    fund_house: { type: String, required: true },
    nav_history: [
      {
        date: { type: Date, required: true },
        nav: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("MutualFund", mutualFundSchema);
