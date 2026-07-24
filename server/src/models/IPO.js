import mongoose from "mongoose";

const ipoSchema = new mongoose.Schema(
  {
    company_name: { type: String, required: true },
    ticker: { type: String, required: true, uppercase: true },
    price_range: { type: String, required: true }, // e.g. "450 - 475"
    min_bid_price: { type: Number, required: true },
    max_bid_price: { type: Number, required: true },
    lot_size: { type: Number, required: true }, // e.g., 30 shares
    open_date: { type: Date, required: true },
    close_date: { type: Date, required: true },
    listing_date: { type: Date, required: true },
    status: {
      type: String,
      enum: ["UPCOMING", "OPEN", "CLOSED", "LISTED"],
      default: "UPCOMING",
    },
    issue_size: { type: String, required: true }, // e.g., "1500 Cr"
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("IPO", ipoSchema);
