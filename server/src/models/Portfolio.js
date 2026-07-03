import mongoose from "mongoose";

const portfolioSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  stock_ticker: { type: String, required: true, uppercase: true },
  quantity: { type: Number, required: true, default: 0 },
  avg_price: { type: Number, required: true, default: 0 },
});

portfolioSchema.index({ user_id: 1, stock_ticker: 1 }, { unique: true });

export default mongoose.model("Portfolio", portfolioSchema);
