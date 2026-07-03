import Stock from "../models/Stock.js";
import Financial from "../models/Financial.js";
import MarketAnalysis from "../models/MarketAnalysis.js";
import { getHistory, getHistoryResult, getSevenDayChange, getOHLCHistory } from "../services/yfinanceService.js";

export const getAllStocks = async (req, res) => {
  try {
    const stocks = await Stock.find();
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getStockDetails = async (req, res) => {
  try {
    const { ticker } = req.params;
    const { range = "1y" } = req.query;

    const stock = await Stock.findOne({ ticker: ticker.toUpperCase() });
    if (!stock) return res.status(404).json({ message: "Stock not found" });

    const yearly = await Financial.find({ stock_ticker: stock.ticker, period_type: "yearly" });
    const quarterly = await Financial.find({ stock_ticker: stock.ticker, period_type: "quarterly" });
    const analysis = await MarketAnalysis.findOne({ stock_ticker: stock.ticker });

    const period2 = new Date();
    const period1 = new Date();
    const rangeMap = { "1d": 1, "1w": 7, "1m": 30, "3m": 90, "1y": 365 };
    const days = rangeMap[range] ?? 365;
    period1.setDate(period1.getDate() - days);

    const { prices: priceHistory, synthetic } = await getHistoryResult(stock.ticker, period1, period2);
    const ohlcHistory = await getOHLCHistory(stock.ticker, period1, period2);

    res.json({ stock, yearly, quarterly, analysis, priceHistory, ohlcHistory, range, syntheticHistory: synthetic });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getSparkline = async (req, res) => {
  try {
    const { ticker } = req.params;
    const period2 = new Date();
    const period1 = new Date();
    period1.setDate(period1.getDate() - 7);
    const history = await getHistory(ticker.toUpperCase(), period1, period2);
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getHighStocks = async (req, res) => {
  try {
    const stocks = await Stock.find({ $expr: { $gte: ["$price", "$high_52"] } });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getLowStocks = async (req, res) => {
  try {
    const stocks = await Stock.find({ $expr: { $lte: ["$price", "$low_52"] } });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const filterStocks = async (req, res) => {
  try {
    const {
      minEps = req.body.min_eps,
      maxEps = req.body.max_eps,
      minPe = req.body.min_pe,
      maxPe = req.body.max_pe,
    } = req.body;

    const peQuery = {};
    if (minPe !== undefined) peQuery.$gte = minPe;
    if (maxPe !== undefined) peQuery.$lte = maxPe;

    let tickers = null;
    if (Object.keys(peQuery).length) {
      const analyses = await MarketAnalysis.find({ pe_ratio: peQuery });
      tickers = analyses.map((a) => a.stock_ticker);
    }

    const epsQuery = {};
    if (minEps !== undefined) epsQuery.$gte = minEps;
    if (maxEps !== undefined) epsQuery.$lte = maxEps;

    const finQuery = { period_type: "yearly" };
    if (Object.keys(epsQuery).length) finQuery.eps_growth = epsQuery;
    if (tickers) finQuery.stock_ticker = { $in: tickers };

    const financials = await Financial.find(finQuery);
    const resultTickers = [...new Set(financials.map((f) => f.stock_ticker))];

    const stocks = await Stock.find({ ticker: { $in: resultTickers } });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getTopMovers = async (req, res) => {
  try {
    const stocks = await Stock.find();
    const movers = await Promise.all(
      stocks.map(async (stock) => {
        try {
          const change = await getSevenDayChange(stock.ticker, stock.price);
          return { ticker: stock.ticker, name: stock.name, price: stock.price, change_7d: change };
        } catch {
          return { ticker: stock.ticker, name: stock.name, price: stock.price, change_7d: 0 };
        }
      })
    );
    movers.sort((a, b) => Math.abs(b.change_7d) - Math.abs(a.change_7d));
    res.json(movers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getHighestEpsGrowth = async (req, res) => {
  try {
    const financials = await Financial.find({ period_type: "yearly" }).sort({ eps_growth: -1 });
    res.json(financials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
