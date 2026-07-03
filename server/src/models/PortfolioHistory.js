import mongoose from "mongoose";

const portfolioHistorySchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  value: { type: Number, required: true },
  cash: { type: Number, default: 0 },
  stock_value: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now },
});

// Index to quickly fetch a user's chronological value history
portfolioHistorySchema.index({ user_id: 1, timestamp: 1 });

export default mongoose.model("PortfolioHistory", portfolioHistorySchema);
