import mongoose from "mongoose";

const mutualFundHoldingSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fund_id: { type: mongoose.Schema.Types.ObjectId, ref: "MutualFund", required: true },
    units: { type: Number, required: true, default: 0 },
    invested_amount: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

mutualFundHoldingSchema.index({ user_id: 1, fund_id: 1 }, { unique: true });

export default mongoose.model("MutualFundHolding", mutualFundHoldingSchema);
