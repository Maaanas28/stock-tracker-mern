import { getPortfolioInsights, getStockAnalysis, chatWithAssistant, getFinancialCoachReport } from "../services/aiService.js";
import Portfolio from "../models/Portfolio.js";
import Stock from "../models/Stock.js";
import User from "../models/User.js";
import MutualFundHolding from "../models/MutualFundHolding.js";
import IntradayPosition from "../models/IntradayPosition.js";

export const portfolioInsights = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.startsWith("replace_")) {
      return res.status(503).json({ message: "AI service not configured — add GROQ_API_KEY to server/.env" });
    }
    const holdings = await Portfolio.find({ user_id: req.user.id });
    const user     = await User.findById(req.user.id);
    const enriched = await Promise.all(
      holdings.map(async (h) => {
        const stock = await Stock.findOne({ ticker: h.stock_ticker });
        return {
          ticker: h.stock_ticker,
          quantity: h.quantity,
          avg_price: h.avg_price,
          current_price: stock?.price,
        };
      })
    );
    const insight = await getPortfolioInsights({ holdings: enriched, cash_balance: user?.balance });
    res.json({ insight });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const stockAnalysis = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.startsWith("replace_")) {
      return res.status(503).json({ message: "AI service not configured — add GROQ_API_KEY to server/.env" });
    }
    const { stockData } = req.body;
    const analysis = await getStockAnalysis(stockData);
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const chat = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.startsWith("replace_")) {
      return res.status(503).json({ message: "AI service not configured — add GROQ_API_KEY to server/.env" });
    }
    const { message, context } = req.body;

    // Fetch user portfolio and cash balance
    const holdings = await Portfolio.find({ user_id: req.user.id });
    const user     = await User.findById(req.user.id);
    const enrichedHoldings = await Promise.all(
      holdings.map(async (h) => {
        const stock = await Stock.findOne({ ticker: h.stock_ticker });
        return {
          ticker: h.stock_ticker,
          quantity: h.quantity,
          avg_price: h.avg_price,
          current_price: stock?.price,
        };
      })
    );

    const fullContext = {
      currentPage: context?.currentPage,
      userPortfolio: {
        holdings: enrichedHoldings,
        cashBalance: user?.balance,
      },
    };

    // If viewing a stock page, fetch details of that stock
    if (context?.activeTicker) {
      const stock = await Stock.findOne({ ticker: context.activeTicker.toUpperCase() });
      if (stock) {
        fullContext.activeStock = {
          ticker: stock.ticker,
          name: stock.name,
          price: stock.price,
          high_52: stock.high_52,
          low_52: stock.low_52,
        };
      }
    }

    const reply = await chatWithAssistant(message, fullContext);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const financialCoach = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.startsWith("replace_")) {
      return res.status(503).json({ message: "AI service not configured — add GROQ_API_KEY to server/.env" });
    }

    const user = await User.findById(req.user.id);
    const holdings = await Portfolio.find({ user_id: req.user.id });
    const mfHoldings = await MutualFundHolding.find({ user_id: req.user.id }).populate("fund_id");
    const intradayPositions = await IntradayPosition.find({ user_id: req.user.id });

    const coachData = {
      cash_balance: user?.balance,
      stock_holdings: holdings.map(h => ({ ticker: h.stock_ticker, quantity: h.quantity, avg_price: h.avg_price })),
      mutual_fund_holdings: mfHoldings.map(m => ({ name: m.fund_id?.name, invested: m.invested_amount })),
      intraday_positions: intradayPositions.map(i => ({ ticker: i.stock_ticker, type: i.type, quantity: i.quantity })),
    };

    const coachReport = await getFinancialCoachReport(coachData);
    res.json(coachReport);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
