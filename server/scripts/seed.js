import mongoose from "mongoose";
import dotenv from "dotenv";
import Broker from "../src/models/Broker.js";
import Stock from "../src/models/Stock.js";
import Financial from "../src/models/Financial.js";
import MarketAnalysis from "../src/models/MarketAnalysis.js";
import { getQuote } from "../src/services/yfinanceService.js";

dotenv.config();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const brokers = [
  { name: "Zerodha" },
  { name: "Groww" },
  { name: "Upstox" },
  { name: "Angel One" },
  { name: "5Paisa" },
];

const nifty50 = [
  { ticker: "RELIANCE.NS", name: "Reliance Industries Ltd.", fallbackPrice: 2950 },
  { ticker: "TCS.NS", name: "Tata Consultancy Services Ltd.", fallbackPrice: 3850 },
  { ticker: "INFY.NS", name: "Infosys Ltd.", fallbackPrice: 1550 },
  { ticker: "HDFCBANK.NS", name: "HDFC Bank Ltd.", fallbackPrice: 1650 },
  { ticker: "ICICIBANK.NS", name: "ICICI Bank Ltd.", fallbackPrice: 1150 },
  { ticker: "SBIN.NS", name: "State Bank of India", fallbackPrice: 830 },
  { ticker: "BHARTIARTL.NS", name: "Bharti Airtel Ltd.", fallbackPrice: 1420 },
  { ticker: "ITC.NS", name: "ITC Ltd.", fallbackPrice: 430 },
  { ticker: "HINDUNILVR.NS", name: "Hindustan Unilever Ltd.", fallbackPrice: 2450 },
  { ticker: "LT.NS", name: "Larsen & Toubro Ltd.", fallbackPrice: 3550 },
  { ticker: "AXISBANK.NS", name: "Axis Bank Ltd.", fallbackPrice: 1250 },
  { ticker: "KOTAKBANK.NS", name: "Kotak Mahindra Bank Ltd.", fallbackPrice: 1750 },
  { ticker: "ADANIENT.NS", name: "Adani Enterprises Ltd.", fallbackPrice: 3100 },
  { ticker: "ULTRACEMCO.NS", name: "UltraTech Cement Ltd.", fallbackPrice: 10500 },
  { ticker: "SUNPHARMA.NS", name: "Sun Pharmaceutical Industries Ltd.", fallbackPrice: 1500 },
  { ticker: "MARUTI.NS", name: "Maruti Suzuki India Ltd.", fallbackPrice: 12200 },
  { ticker: "TATAMOTORS.NS", name: "Tata Motors Ltd.", fallbackPrice: 950 },
  { ticker: "NTPC.NS", name: "NTPC Ltd.", fallbackPrice: 360 },
  { ticker: "ONGC.NS", name: "Oil & Natural Gas Corporation Ltd.", fallbackPrice: 270 },
  { ticker: "COALINDIA.NS", name: "Coal India Ltd.", fallbackPrice: 470 },
  { ticker: "POWERGRID.NS", name: "Power Grid Corporation of India Ltd.", fallbackPrice: 280 },
  { ticker: "JSWSTEEL.NS", name: "JSW Steel Ltd.", fallbackPrice: 900 },
  { ticker: "TATASTEEL.NS", name: "Tata Steel Ltd.", fallbackPrice: 170 },
  { ticker: "HCLTECH.NS", name: "HCL Technologies Ltd.", fallbackPrice: 1450 },
  { ticker: "M&M.NS", name: "Mahindra & Mahindra Ltd.", fallbackPrice: 2800 },
  { ticker: "BAJFINANCE.NS", name: "Bajaj Finance Ltd.", fallbackPrice: 7100 },
  { ticker: "LTIM.NS", name: "LTIMindtree Ltd.", fallbackPrice: 4900 },
  { ticker: "WIPRO.NS", name: "Wipro Ltd.", fallbackPrice: 480 },
  { ticker: "TITAN.NS", name: "Titan Company Ltd.", fallbackPrice: 3300 },
  { ticker: "ASIANPAINT.NS", name: "Asian Paints Ltd.", fallbackPrice: 2900 },
  { ticker: "NESTLEIND.NS", name: "Nestle India Ltd.", fallbackPrice: 25000 },
  { ticker: "BAJAJFINSV.NS", name: "Bajaj Finserv Ltd.", fallbackPrice: 1600 },
  { ticker: "GRASIM.NS", name: "Grasim Industries Ltd.", fallbackPrice: 2400 },
  { ticker: "HINDALCO.NS", name: "Hindalco Industries Ltd.", fallbackPrice: 650 },
  { ticker: "CIPLA.NS", name: "Cipla Ltd.", fallbackPrice: 1500 },
  { ticker: "ADANIPORTS.NS", name: "Adani Ports & SEZ Ltd.", fallbackPrice: 1350 },
  { ticker: "DRREDDY.NS", name: "Dr. Reddy's Laboratories Ltd.", fallbackPrice: 6100 },
  { ticker: "TRENT.NS", name: "Trent Ltd.", fallbackPrice: 4800 },
  { ticker: "BEL.NS", name: "Bharat Electronics Ltd.", fallbackPrice: 290 },
  { ticker: "HAL.NS", name: "Hindustan Aeronautics Ltd.", fallbackPrice: 4100 },
  { ticker: "TATACONSUM.NS", name: "Tata Consumer Products Ltd.", fallbackPrice: 1100 },
  { ticker: "JIOFIN.NS", name: "Jio Financial Services Ltd.", fallbackPrice: 350 },
  { ticker: "SHRIRAMFIN.NS", name: "Shriram Finance Ltd.", fallbackPrice: 2400 },
  { ticker: "BPCL.NS", name: "Bharat Petroleum Corporation Ltd.", fallbackPrice: 600 },
  { ticker: "TECHM.NS", name: "Tech Mahindra Ltd.", fallbackPrice: 1350 },
  { ticker: "INDUSINDBK.NS", name: "IndusInd Bank Ltd.", fallbackPrice: 1450 },
  { ticker: "EICHERMOT.NS", name: "Eicher Motors Ltd.", fallbackPrice: 4600 },
  { ticker: "BRITANNIA.NS", name: "Britannia Industries Ltd.", fallbackPrice: 5200 },
  { ticker: "APOLLOHOSP.NS", name: "Apollo Hospitals Enterprise Ltd.", fallbackPrice: 6200 },
  { ticker: "HEROMOTOCO.NS", name: "Hero MotoCorp Ltd.", fallbackPrice: 5500 }
];

const generateFinancials = (ticker, basePrice) => {
  const records = [];
  // Scaling factors based on price to make the numbers look somewhat realistic
  const scale = basePrice * 100000;

  // Yearly data
  const years = ["2022", "2023", "2024"];
  years.forEach((yr, idx) => {
    records.push({
      stock_ticker: ticker,
      period_type: "yearly",
      period: yr,
      eps_growth: Math.round((Math.random() * 25 - 5) * 100) / 100, // -5% to +20%
      revenue_growth: Math.round((Math.random() * 20 + 3) * 100) / 100, // 3% to 23%
      profit: Math.round(scale * (1 + idx * 0.15)),
      earnings: Math.round(scale * 0.12 * (1 + idx * 0.1)),
    });
  });

  // Quarterly data
  const quarters = ["Q1-2025", "Q2-2025"];
  quarters.forEach((q, idx) => {
    records.push({
      stock_ticker: ticker,
      period_type: "quarterly",
      period: q,
      eps_growth: Math.round((Math.random() * 10 - 2) * 100) / 100,
      revenue_growth: Math.round((Math.random() * 12 + 1) * 100) / 100,
      profit: Math.round((scale / 4) * (1 + idx * 0.05)),
      earnings: Math.round((scale / 4) * 0.12 * (1 + idx * 0.03)),
    });
  });

  return records;
};

const run = async () => {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Clearing old seed data...");

  await Broker.deleteMany({});
  await Stock.deleteMany({});
  await Financial.deleteMany({});
  await MarketAnalysis.deleteMany({});

  console.log("Seeding brokers...");
  await Broker.insertMany(brokers);

  console.log("Seeding Nifty 50 stocks (fetching live quotes where possible)...");
  for (let i = 0; i < nifty50.length; i++) {
    const s = nifty50[i];
    let price = s.fallbackPrice;
    let high_52 = s.fallbackPrice * 1.25;
    let low_52 = s.fallbackPrice * 0.75;
    let pe_ratio = 22 + (Math.random() * 15 - 5);
    let dividend_yield = Math.round(Math.random() * 2.5 * 100) / 100;
    let market_cap = Math.round(s.fallbackPrice * 50000000);
    let volume = Math.round(Math.random() * 1000000 + 100000);

    try {
      console.log(`[${i+1}/${nifty50.length}] Fetching live quote for ${s.ticker}...`);
      const quote = await getQuote(s.ticker);
      if (quote.price) {
        price = quote.price;
        high_52 = quote.high_52 ?? (price * 1.25);
        low_52 = quote.low_52 ?? (price * 0.75);
        pe_ratio = quote.pe_ratio ?? pe_ratio;
        dividend_yield = quote.dividend_yield ?? dividend_yield;
        market_cap = quote.market_cap ?? market_cap;
        volume = quote.volume ?? volume;
      }
    } catch (err) {
      console.log(`  Failed to fetch ${s.ticker}, using fallback metrics. Error: ${err.message}`);
    }

    // Insert Stock
    await Stock.create({
      ticker: s.ticker,
      name: s.name,
      price,
      high_52,
      low_52,
    });

    // Insert Market Analysis
    await MarketAnalysis.create({
      stock_ticker: s.ticker,
      pe_ratio,
      dividend_yield,
      market_cap,
      volume,
    });

    // Generate & Insert Financials
    const financials = generateFinancials(s.ticker, price);
    await Financial.insertMany(financials);

    // Throttling to prevent API blocks during seeding
    await sleep(250);
  }

  console.log("Seed complete successfully.");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Seed script failed:", err);
  process.exit(1);
});
