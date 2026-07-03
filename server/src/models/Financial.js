import mongoose from "mongoose";

const financialSchema = new mongoose.Schema({
  stock_ticker: { type: String, required: true, uppercase: true },
  period_type: { type: String, enum: ["yearly", "quarterly"], required: true },
  period: { type: String, required: true }, // e.g. "2024" or "Q1-2024"
  eps_growth: Number,
  revenue_growth: Number,
  profit: Number,
  earnings: Number,
});

financialSchema.index({ stock_ticker: 1, period_type: 1, period: 1 }, { unique: true });

export default mongoose.model("Financial", financialSchema);
