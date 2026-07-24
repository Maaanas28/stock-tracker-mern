import mongoose from "mongoose";

const stockSchema = new mongoose.Schema(
  {
    ticker: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    high_52: { type: Number, default: 0 },
    low_52: { type: Number, default: 0 },
    is_etf: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Stock", stockSchema);
