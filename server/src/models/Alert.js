import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  ticker: { type: String, required: true, uppercase: true },
  target_price: { type: Number, required: true },
  direction: { type: String, enum: ["above", "below"], required: true },
  triggered: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

export default mongoose.model("Alert", alertSchema);
