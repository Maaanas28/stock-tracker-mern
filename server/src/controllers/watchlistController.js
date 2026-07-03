import Watchlist from "../models/Watchlist.js";
import Stock from "../models/Stock.js";

export const getWatchlist = async (req, res) => {
  try {
    const entries = await Watchlist.find({ user_id: req.user.id });
    const tickers = entries.map((e) => e.stock_ticker);

    const stocks = await Stock.find({ ticker: { $in: tickers } });
    const stockMap = Object.fromEntries(stocks.map((s) => [s.ticker, s]));

    const result = entries.map((e) => ({
      _id: e._id,
      stock_ticker: e.stock_ticker,
      added_at: e.createdAt,
      stock: stockMap[e.stock_ticker] || null,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addToWatchlist = async (req, res) => {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const entry = await Watchlist.findOneAndUpdate(
      { user_id: req.user.id, stock_ticker: ticker },
      { user_id: req.user.id, stock_ticker: ticker },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(entry);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Already in watchlist" });
    }
    res.status(500).json({ message: err.message });
  }
};

export const removeFromWatchlist = async (req, res) => {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const result = await Watchlist.deleteOne({
      user_id: req.user.id,
      stock_ticker: ticker,
    });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Not in watchlist" });
    }
    res.json({ message: "Removed from watchlist" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
