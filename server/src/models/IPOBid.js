import mongoose from "mongoose";

const ipoBidSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ipo_id: { type: mongoose.Schema.Types.ObjectId, ref: "IPO", required: true },
    bid_price: { type: Number, required: true },
    lots: { type: Number, required: true },
    total_amount: { type: Number, required: true }, // bid_price * lots * lot_size
    status: {
      type: String,
      enum: ["APPLIED", "ALLOTTED", "NOT_ALLOTTED", "REFUNDED"],
      default: "APPLIED",
    },
  },
  { timestamps: true }
);

export default mongoose.model("IPOBid", ipoBidSchema);
