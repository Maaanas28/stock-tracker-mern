import mongoose from "mongoose";

const intradayPositionSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stock_ticker: { type: String, required: true, uppercase: true },
    type: { type: String, enum: ["LONG", "SHORT"], required: true },
    quantity: { type: Number, required: true },
    avg_price: { type: Number, required: true },
    margin_used: { type: Number, required: true },
  },
  { timestamps: true }
);

intradayPositionSchema.index({ user_id: 1, stock_ticker: 1, type: 1 }, { unique: true });

export default mongoose.model("IntradayPosition", intradayPositionSchema);
