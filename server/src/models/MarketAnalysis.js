import mongoose from "mongoose";

const marketAnalysisSchema = new mongoose.Schema({
  stock_ticker: { type: String, required: true, unique: true, uppercase: true },
  pe_ratio: Number,
  dividend_yield: Number,
  market_cap: Number,
  volume: Number,
});

export default mongoose.model("MarketAnalysis", marketAnalysisSchema);
