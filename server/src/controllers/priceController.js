import Stock from "../models/Stock.js";
import MarketAnalysis from "../models/MarketAnalysis.js";
import { getQuote } from "../services/yfinanceService.js";

export const updatePrices = async (req, res) => {
  try {
    const stocks = await Stock.find();
    const results = [];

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

        results.push({ ticker: stock.ticker, status: "updated" });
      } catch (err) {
        results.push({ ticker: stock.ticker, status: "failed", error: err.message });
      }
    }

    res.json({ message: "Price update complete", results });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
