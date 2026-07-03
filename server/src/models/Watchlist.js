import mongoose from "mongoose";

const watchlistSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stock_ticker: { type: String, required: true, uppercase: true },
  },
  { timestamps: true }
);

// Prevent duplicate entries per user+ticker
watchlistSchema.index({ user_id: 1, stock_ticker: 1 }, { unique: true });

export default mongoose.model("Watchlist", watchlistSchema);
