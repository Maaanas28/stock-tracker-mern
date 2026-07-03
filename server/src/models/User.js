import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    brokerage_id: { type: mongoose.Schema.Types.ObjectId, ref: "Broker" },
    balance: { type: Number, default: 10000 },
    is_admin: { type: Boolean, default: false },
    reset_token: { type: String },
    reset_token_expires: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
