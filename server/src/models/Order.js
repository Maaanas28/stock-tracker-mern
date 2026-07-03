import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  stock_ticker: { type: String, required: true, uppercase: true },
  type: { type: String, enum: ["BUY", "SELL"], required: true },
  order_type: { type: String, enum: ["MARKET", "LIMIT"], default: "MARKET" },
  quantity: { type: Number, required: true },
  limit_price: { type: Number, default: null },
  status: { type: String, enum: ["PENDING", "FILLED", "CANCELLED"], default: "PENDING" },
  created_at: { type: Date, default: Date.now },
  filled_at: { type: Date, default: null },
});

export default mongoose.model("Order", orderSchema);
