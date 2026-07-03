import mongoose from "mongoose";

const brokerSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  user_count: { type: Number, default: 0 },
});

export default mongoose.model("Broker", brokerSchema);
