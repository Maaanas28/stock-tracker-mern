import mongoose from "mongoose";
import dotenv from "dotenv";
import Broker from "../src/models/Broker.js";
import Stock from "../src/models/Stock.js";
import Financial from "../src/models/Financial.js";
import MarketAnalysis from "../src/models/MarketAnalysis.js";
import MutualFund from "../src/models/MutualFund.js";
import IPO from "../src/models/IPO.js";
import IntradayPosition from "../src/models/IntradayPosition.js";
import MutualFundHolding from "../src/models/MutualFundHolding.js";
import SIP from "../src/models/SIP.js";
import IPOBid from "../src/models/IPOBid.js";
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

const etfs = [
  { ticker: "NIFTYBEES.NS", name: "Nippon India ETF Nifty BeES", fallbackPrice: 265, is_etf: true },
  { ticker: "JUNIORBEES.NS", name: "Nippon India ETF Junior BeES", fallbackPrice: 620, is_etf: true },
  { ticker: "GOLDBEES.NS", name: "Nippon India ETF Gold BeES", fallbackPrice: 62, is_etf: true },
  { ticker: "BANKBEES.NS", name: "Nippon India ETF Bank BeES", fallbackPrice: 510, is_etf: true },
  { ticker: "MON100.NS", name: "Motilal Oswal Nasdaq 100 ETF", fallbackPrice: 165, is_etf: true }
];

const mutualFunds = [
  {
    name: "Parag Parikh Flexi Cap Fund Direct Growth",
    category: "Equity",
    risk_level: "Very High",
    nav: 85.50,
    returns_1y: 28.4,
    returns_3y: 22.1,
    returns_5y: 19.8,
    min_sip_amount: 1000,
    min_lumpsum_amount: 1000,
    expense_ratio: 0.65,
    fund_house: "Parag Parikh Mutual Fund"
  },
  {
    name: "Nippon India Small Cap Fund Direct Growth",
    category: "Equity",
    risk_level: "Very High",
    nav: 154.20,
    returns_1y: 42.1,
    returns_3y: 35.6,
    returns_5y: 28.3,
    min_sip_amount: 500,
    min_lumpsum_amount: 5000,
    expense_ratio: 0.70,
    fund_house: "Nippon India Mutual Fund"
  },
  {
    name: "HDFC Mid-Cap Opportunities Direct Growth",
    category: "Equity",
    risk_level: "Very High",
    nav: 172.80,
    returns_1y: 34.5,
    returns_3y: 26.8,
    returns_5y: 21.4,
    min_sip_amount: 500,
    min_lumpsum_amount: 5000,
    expense_ratio: 0.75,
    fund_house: "HDFC Mutual Fund"
  },
  {
    name: "SBI Bluechip Fund Direct Growth",
    category: "Equity",
    risk_level: "High",
    nav: 92.40,
    returns_1y: 18.2,
    returns_3y: 15.4,
    returns_5y: 14.8,
    min_sip_amount: 500,
    min_lumpsum_amount: 5000,
    expense_ratio: 0.85,
    fund_house: "SBI Mutual Fund"
  },
  {
    name: "ICICI Prudential Equity & Debt Fund Direct Growth",
    category: "Hybrid",
    risk_level: "High",
    nav: 320.10,
    returns_1y: 22.8,
    returns_3y: 19.5,
    returns_5y: 17.2,
    min_sip_amount: 500,
    min_lumpsum_amount: 5000,
    expense_ratio: 0.90,
    fund_house: "ICICI Prudential Mutual Fund"
  }
];

const ipos = [
  {
    company_name: "Swiggy Limited",
    ticker: "SWIGGY",
    price_range: "₹371 - ₹390",
    min_bid_price: 371,
    max_bid_price: 390,
    lot_size: 38,
    open_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // opened 2 days ago
    close_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // closes in 3 days
    listing_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    status: "OPEN",
    issue_size: "11,327 Cr",
    description: "Swiggy Limited is a consumer technology company that provides users with an easy-to-use platform that includes food delivery, quick commerce, and out-of-home consumption services."
  },
  {
    company_name: "NTPC Green Energy Limited",
    ticker: "NTPCGREEN",
    price_range: "₹102 - ₹108",
    min_bid_price: 102,
    max_bid_price: 108,
    lot_size: 138,
    open_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // opens in 5 days
    close_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    listing_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    status: "UPCOMING",
    issue_size: "10,000 Cr",
    description: "NTPC Green Energy Limited is a wholly owned subsidiary of NTPC Limited. It focuses on solar, wind, and green hydrogen power projects to drive India's renewable energy transition."
  },
  {
    company_name: "Hyundai Motor India Limited",
    ticker: "HYUNDAI",
    price_range: "₹1865 - ₹1960",
    min_bid_price: 1865,
    max_bid_price: 1960,
    lot_size: 7,
    open_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // closed
    close_date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    listing_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // already listed
    status: "CLOSED",
    issue_size: "27,870 Cr",
    description: "Hyundai Motor India is the second-largest carmaker in India. It is a subsidiary of Hyundai Motor Company of South Korea, operating a state-of-the-art plant near Chennai."
  }
];

const generateFinancials = (ticker, basePrice) => {
  const records = [];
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

const generateNavHistory = (nav) => {
  const history = [];
  let currentNav = nav;
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const drift = (Math.random() - 0.48) * 0.015; // slightly upward bias
    currentNav = Math.round(currentNav * (1 - drift) * 100) / 100;
    history.push({ date, nav: currentNav });
  }
  return history.reverse();
};

const run = async () => {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Clearing old seed data...");

  await Broker.deleteMany({});
  await Stock.deleteMany({});
  await Financial.deleteMany({});
  await MarketAnalysis.deleteMany({});
  await MutualFund.deleteMany({});
  await IPO.deleteMany({});
  await IntradayPosition.deleteMany({});
  await MutualFundHolding.deleteMany({});
  await SIP.deleteMany({});
  await IPOBid.deleteMany({});

  console.log("Seeding brokers...");
  await Broker.insertMany(brokers);

  // Combine nifty50 and ETFs to seed as Stocks
  const allTradables = [
    ...nifty50.map(s => ({ ...s, is_etf: false })),
    ...etfs.map(e => ({ ...e, is_etf: true }))
  ];

  console.log(`Seeding ${allTradables.length} stocks & ETFs...`);
  for (let i = 0; i < allTradables.length; i++) {
    const s = allTradables[i];
    let price = s.fallbackPrice;
    let high_52 = s.fallbackPrice * 1.25;
    let low_52 = s.fallbackPrice * 0.75;
    let pe_ratio = 22 + (Math.random() * 15 - 5);
    let dividend_yield = Math.round(Math.random() * 2.5 * 100) / 100;
    let market_cap = Math.round(s.fallbackPrice * 50000000);
    let volume = Math.round(Math.random() * 1000000 + 100000);

    try {
      console.log(`[${i+1}/${allTradables.length}] Fetching live quote for ${s.ticker}...`);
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
      console.log(`  Failed to fetch ${s.ticker}, using fallback metrics.`);
    }

    // Insert Stock
    await Stock.create({
      ticker: s.ticker,
      name: s.name,
      price,
      high_52,
      low_52,
      is_etf: s.is_etf || false,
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

  console.log("Seeding Mutual Funds...");
  for (const mf of mutualFunds) {
    const nav_history = generateNavHistory(mf.nav);
    await MutualFund.create({
      ...mf,
      nav_history,
    });
  }

  console.log("Seeding IPOs...");
  await IPO.insertMany(ipos);

  console.log("Seed completed successfully.");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Seed script failed:", err);
  process.exit(1);
});
