import mongoose from "mongoose";

const sipSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fund_id: { type: mongoose.Schema.Types.ObjectId, ref: "MutualFund", required: true },
    amount: { type: Number, required: true },
    frequency: { type: String, enum: ["DAILY", "WEEKLY", "MONTHLY"], default: "MONTHLY" },
    next_date: { type: Date, required: true },
    status: { type: String, enum: ["ACTIVE", "PAUSED", "COMPLETED"], default: "ACTIVE" },
  },
  { timestamps: true }
);

export default mongoose.model("SIP", sipSchema);
