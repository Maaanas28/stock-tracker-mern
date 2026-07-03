import express from "express";
import { protect } from "../middleware/auth.js";
import User from "../models/User.js";
import Portfolio from "../models/Portfolio.js";
import Stock from "../models/Stock.js";

const router = express.Router();

let cachedLeaderboard = null;
let lastCacheTime = 0;
const CACHE_TTL = 60000; // 60 seconds

const formatPrivacyName = (fullName) => {
  if (!fullName) return "Anonymous";
  const parts = fullName.trim().split(/\s+/);
  if (parts.length > 1) {
    return `${parts[0]} ${parts[1][0]}.`;
  }
  return parts[0];
};

router.get("/", protect, async (req, res) => {
  try {
    const now = Date.now();
    if (cachedLeaderboard && (now - lastCacheTime < CACHE_TTL)) {
      // Map cached results to add dynamic `isCurrentUser` flag
      const result = cachedLeaderboard.map((item) => ({
        ...item,
        isCurrentUser: item.userId === req.user.id,
      }));
      return res.json(result);
    }

    const users = await User.find({});
    const stocks = await Stock.find({});
    const stockPriceMap = {};
    stocks.forEach((s) => {
      stockPriceMap[s.ticker] = s.price;
    });

    const leaderboardData = await Promise.all(
      users.map(async (u) => {
        const holdings = await Portfolio.find({ user_id: u._id });
        let stockVal = 0;
        holdings.forEach((h) => {
          const currentPrice = stockPriceMap[h.stock_ticker] || 0;
          stockVal += h.quantity * currentPrice;
        });

        const totalValue = Math.round((u.balance + stockVal) * 100) / 100;
        const startBalance = 10000; // Starting ₹10,000
        const percentGain = Math.round(((totalValue - startBalance) / startBalance) * 10000) / 100;

        return {
          userId: u._id.toString(),
          name: formatPrivacyName(u.name),
          total_value: totalValue,
          percent_gain: percentGain,
        };
      })
    );

    // Sort by total_value descending
    leaderboardData.sort((a, b) => b.total_value - a.total_value);

    // Take top 20 and append rank
    const top20 = leaderboardData.slice(0, 20).map((u, index) => ({
      rank: index + 1,
      name: u.name,
      total_value: u.total_value,
      percent_gain: u.percent_gain,
      userId: u.userId, // keep for comparison in cache
    }));

    cachedLeaderboard = top20;
    lastCacheTime = now;

    const result = top20.map((item) => ({
      rank: item.rank,
      name: item.name,
      total_value: item.total_value,
      percent_gain: item.percent_gain,
      isCurrentUser: item.userId === req.user.id,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
