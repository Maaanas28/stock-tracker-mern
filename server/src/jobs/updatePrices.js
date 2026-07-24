import cron from "node-cron";
import Stock from "../models/Stock.js";
import MarketAnalysis from "../models/MarketAnalysis.js";
import User from "../models/User.js";
import Portfolio from "../models/Portfolio.js";
import PortfolioHistory from "../models/PortfolioHistory.js";
import { getQuote } from "../services/yfinanceService.js";
import { isMarketOpen } from "../utils/marketHours.js";

// Runs every hour — but only during NSE/BSE market hours (09:15–15:30 IST Mon–Fri)
export const startPriceUpdateJob = () => {
  cron.schedule("0 * * * *", async () => {
    if (!isMarketOpen()) {
      console.log("[PriceUpdateJob] Market closed — skipping price update.");
      return;
    }
    console.log("Running scheduled price update...");
    const stocks = await Stock.find();

    for (const stock of stocks) {
      try {
        const quote = await getQuote(stock.ticker);
        stock.price = quote.price ?? stock.price;
        stock.high_52 = quote.high_52 ?? stock.high_52;
        stock.low_52 = quote.low_52 ?? stock.low_52;
        await stock.save();

        await MarketAnalysis.findOneAndUpdate(
          { stock_ticker: stock.ticker },
          {
            pe_ratio: quote.pe_ratio,
            dividend_yield: quote.dividend_yield,
            market_cap: quote.market_cap,
            volume: quote.volume,
          },
          { upsert: true }
        );
      } catch (err) {
        console.error(`Failed to update ${stock.ticker}:`, err.message);
      }
    }
    console.log("Scheduled price update complete.");

    console.log("Recording user portfolio snapshots...");
    try {
      const users = await User.find();
      for (const user of users) {
        const holdings = await Portfolio.find({ user_id: user._id });
        let stockValue = 0;
        for (const h of holdings) {
          const stock = await Stock.findOne({ ticker: h.stock_ticker });
          stockValue += h.quantity * (stock?.price || 0);
        }
        await PortfolioHistory.create({
          user_id: user._id,
          value: Math.round((user.balance + stockValue) * 100) / 100,
          cash: user.balance,
          stock_value: Math.round(stockValue * 100) / 100,
          timestamp: new Date(),
        });
      }
      console.log("Portfolio snapshots recorded successfully.");
    } catch (err) {
      console.error("Failed to record portfolio snapshots:", err.message);
    }
  });
};
