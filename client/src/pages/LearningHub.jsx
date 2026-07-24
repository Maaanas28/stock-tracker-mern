import { useState, useEffect } from "react";
import { Award, BookOpen, CheckCircle, HelpCircle, Trophy, Sparkles, ExternalLink, ChevronDown, ChevronRight } from "lucide-react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useAuth } from "../context/useAuth";

/* ── Full Guide Content ──────────────────────────────────────────────────── */
const GUIDES = [
  {
    id: "stocks",
    emoji: "📈",
    title: "Delivery / Cash Trading",
    tagline: "The foundation of stock market investing.",
    sections: [
      {
        heading: "What is Delivery Trading?",
        body: `Delivery trading (also called Cash Equity or CNC — Cash aNd Carry) is the most fundamental way to invest in the stock market. When you buy shares in delivery mode, those shares are electronically credited to your Demat (Dematerialised) account within T+1 settlement days. You become a part-owner of that company.

Unlike intraday trades, you have no obligation to close your position before the end of the day. You can hold shares for hours, days, months, or even decades. The only cost is the brokerage fee on buy and sell, plus applicable taxes (STT, GST, SEBI turnover fees, stamp duty).`
      },
      {
        heading: "How Profit & Loss Works",
        body: `Your P&L in delivery trading is straightforward:

  Profit = (Sell Price − Buy Price) × Quantity − Brokerage & Taxes

If you buy 10 shares of Reliance at ₹2,400 and sell at ₹2,600, your gross profit is ₹2,000. After deducting brokerage and taxes (~0.1–0.5%), your net profit is slightly lower.

Long-term capital gains (LTCG) on equity — held over 1 year — above ₹1 lakh per year are taxed at 10%. Short-term capital gains (STCG) — held under 1 year — are taxed at 15%.`
      },
      {
        heading: "Fundamental Analysis — The Key Skill",
        body: `Delivery investors use Fundamental Analysis to evaluate a company's true worth:

• P/E Ratio (Price-to-Earnings): Stock price ÷ Earnings Per Share. Lower P/E may indicate undervaluation.
• P/B Ratio (Price-to-Book): Market cap ÷ Book value. Useful for banking stocks.
• Debt-to-Equity: High debt can be risky in rising interest rate environments.
• Revenue & Profit Growth: Consistent 15–20% annual growth is generally healthy.
• Free Cash Flow: Companies generating strong FCF can sustain dividends and expansions.
• Return on Equity (ROE): Measures how efficiently a company uses shareholder capital.

Study a company's annual reports, DRHP, quarterly results, and management commentary before investing.`
      },
      {
        heading: "Risk Management",
        body: `Even in long-term delivery investing, risk management is vital:
• Never put more than 5–10% of your portfolio in a single stock.
• Diversify across 8–12 sectors.
• Don't buy on hype alone — check fundamentals first.
• Keep 10–20% in cash/liquid funds for dip-buying opportunities.
• Review your portfolio quarterly and exit positions that have deteriorated fundamentally.`
      }
    ],
    links: [
      { label: "NSE India — Fundamentals Guide", url: "https://www.nseindia.com/education/content/equity_fundamental_analysis_slides.pdf" },
      { label: "Zerodha Varsity — Stock Market Basics", url: "https://zerodha.com/varsity/module/introduction-to-stock-markets/" },
      { label: "BSE India — Investor Education", url: "https://www.bseindia.com/investors/investoreducation.html" }
    ]
  },
  {
    id: "intraday",
    emoji: "⚡",
    title: "Intraday Trading",
    tagline: "High-speed, high-risk, same-day settlement.",
    sections: [
      {
        heading: "What is Intraday Trading?",
        body: `Intraday trading (also called Day Trading or MIS — Margin Intraday Square-off) means entering AND exiting a trade within the same trading day — before 3:15 PM market close. You do not receive shares in your Demat account; the position is purely speculative.

Because positions are closed the same day, brokers grant leverage (also called margin). In this platform, you receive 5× leverage — meaning with ₹2,000 cash, you can take a ₹10,000 position. If the broker uses auto square-off, any open position at 3:15 PM is automatically closed at market price.`
      },
      {
        heading: "5× Leverage — The Double-Edged Sword",
        body: `Leverage amplifies both profits AND losses equally.

Example (5× leverage):
• You buy 50 shares of TCS at ₹3,800 using ₹38,000 position (only ₹7,600 margin blocked).
• TCS rises 1% to ₹3,838. You profit ₹1,900 — a 25% return on your margin.
• TCS falls 1% to ₹3,762. You LOSE ₹1,900 — a 25% loss on your margin.

A 2% adverse move wipes out 50% of your blocked margin. This is why intraday trading requires strict stop-losses.`
      },
      {
        heading: "Technical Analysis — The Intraday Toolkit",
        body: `Intraday traders rely on Technical Analysis — the study of price charts and patterns:

• Candlestick Patterns: Doji, Hammer, Engulfing, Morning Star — each signals potential reversals.
• Support & Resistance: Price levels where buying or selling pressure consistently appears.
• Moving Averages: 9 EMA (fast) and 21 EMA (slow). A bullish cross signals momentum.
• RSI (Relative Strength Index): Above 70 = overbought; below 30 = oversold.
• VWAP (Volume-Weighted Average Price): The most important intraday indicator. Price above VWAP = bullish bias; below = bearish.
• Volume Spikes: High volume confirms breakouts; low-volume moves are often false.`
      },
      {
        heading: "Rule-Based Trading System",
        body: `Successful intraday traders follow strict rules:
• Never risk more than 1–2% of capital on a single trade.
• Always pre-define your entry, target, and stop-loss before entering.
• Take 2–3 quality setups per day; don't overtrade.
• Stop trading after 2 consecutive losses — emotional decisions destroy capital.
• Trade only the first 1 hour and last 30 minutes when volatility and volume are highest.`
      }
    ],
    links: [
      { label: "Zerodha Varsity — Technical Analysis", url: "https://zerodha.com/varsity/module/technical-analysis/" },
      { label: "TradingView — Chart School", url: "https://www.tradingview.com/chart/" },
      { label: "NSE India — Market Data", url: "https://www.nseindia.com/market-data/live-market-indices" }
    ]
  },
  {
    id: "shorting",
    emoji: "📉",
    title: "Short Selling",
    tagline: "Profit when prices fall.",
    sections: [
      {
        heading: "What is Short Selling?",
        body: `Short selling is selling shares you don't own, with the expectation of buying them back cheaper later. In intraday mode, you borrow shares from the broker's pool, sell them at the current market price, then buy them back (called "covering") before end of day.

Profit = (Short Entry Price − Cover Price) × Quantity

Example: You short 100 shares of Infosys at ₹1,600 (sell first). Infosys falls to ₹1,550. You cover (buy) at ₹1,550. Profit = ₹50 × 100 = ₹5,000 minus brokerage.`
      },
      {
        heading: "Why Short Selling Exists",
        body: `Short selling serves important economic functions:
• Price Discovery: Short sellers identify overvalued stocks and bring prices to fair value.
• Liquidity: Short positions add supply to overbought markets.
• Hedging: Portfolio managers short index futures to hedge long equity exposure.

In India, intraday short selling is freely allowed. Overnight short selling (delivery) requires borrowing via the Stock Lending & Borrowing (SLB) mechanism, which is complex.`
      },
      {
        heading: "The Risk of Short Selling",
        body: `Short selling has asymmetric risk:
• Max profit on a short: 100% (if stock goes to zero).
• Max loss on a short: UNLIMITED (a stock can theoretically rise infinitely).

This is why short squeezes are devastating. If a shorted stock rises sharply, short sellers rush to cover, driving the price even higher. ALWAYS use stop-losses on short positions. The moment a stock breaks above your entry, exit immediately.`
      },
      {
        heading: "When to Short Sell",
        body: `Look for these conditions before shorting:
• Stock is trading below VWAP consistently.
• A strong bearish candlestick pattern at resistance (e.g. Bearish Engulfing at 52-week high).
• Negative news catalyst — profit warning, fraud allegations, sector headwinds.
• RSI above 75 with bearish divergence on 15-minute chart.
• Overall Nifty is in a downtrend on the day.

Never short fundamentally strong stocks during an uptrend without a catalyst.`
      }
    ],
    links: [
      { label: "Zerodha Varsity — Futures & Options", url: "https://zerodha.com/varsity/module/futures-trading/" },
      { label: "SEBI — Short Selling Circular", url: "https://www.sebi.gov.in/legal/circulars/feb-2008/short-selling_1163.html" }
    ]
  },
  {
    id: "mfs",
    emoji: "🏦",
    title: "Mutual Funds & SIP",
    tagline: "Professionally managed, diversified investing.",
    sections: [
      {
        heading: "What are Mutual Funds?",
        body: `A mutual fund is a pool of money collected from thousands of investors and managed by a professional Fund Manager. The fund invests this money in a diversified basket of stocks, bonds, or both — as per its stated mandate. Each investor owns units proportional to their investment.

The Net Asset Value (NAV) is the price per unit. It is calculated daily:
  NAV = (Total Assets of Fund − Liabilities) ÷ Total Units Outstanding

If a fund's NAV today is ₹52 and it was ₹40 a year ago, the fund has delivered a 30% return in one year.`
      },
      {
        heading: "Types of Mutual Funds",
        body: `Equity Funds — primarily invest in stocks. Higher risk, higher potential return over long term.
  • Large-Cap Funds: Nifty 50 / Sensex companies. Stable but moderate growth.
  • Mid-Cap Funds: Higher growth potential, higher volatility.
  • Small-Cap Funds: Highest potential but very volatile.
  • Flexi-Cap / Multi-Cap: Invest across all market capitalizations.

Debt Funds — invest in bonds, government securities, money market instruments. Lower risk, steady returns (6–8% annually).

Hybrid Funds — mix of equity and debt. Balanced / Aggressive Hybrid funds for moderate risk investors.

Index Funds — passively track an index (Nifty 50, Sensex). No fund manager bias; very low expense ratio (~0.1%).`
      },
      {
        heading: "SIP — Systematic Investment Plan",
        body: `A SIP allows you to invest a fixed amount (e.g. ₹5,000) every month automatically. The key benefits are:

• Rupee Cost Averaging: When NAV is high, your fixed amount buys fewer units. When NAV is low, it buys more. Over time, your average cost per unit is lower than if you bought a lump sum at the wrong time.
• Power of Compounding: ₹5,000/month at 12% CAGR for 20 years = ₹49.96 lakh (invested ₹12 lakh).
• Discipline: Eliminates the need to time the market.
• Flexibility: You can pause, increase, or stop a SIP anytime.

Use a SIP Calculator to see how even small monthly amounts grow dramatically over time.`
      },
      {
        heading: "Key Terms",
        body: `• AUM (Assets Under Management): Total money managed by the fund.
• Expense Ratio: Annual fee charged by the fund (e.g. 0.5–1.5% for active, 0.1% for index).
• Exit Load: Fee charged on redemption within a certain period (usually 1% if redeemed within 1 year for equity funds).
• ELSS (Equity Linked Savings Scheme): Tax-saving mutual fund with 3-year lock-in. Qualifies for Section 80C deduction up to ₹1.5 lakh.
• Benchmark: The index the fund tries to beat (e.g. Nifty 50 TRI for a large-cap fund).`
      }
    ],
    links: [
      { label: "AMFI India — MF Education", url: "https://www.amfiindia.com/investor-corner/knowledge-center" },
      { label: "Zerodha Varsity — Mutual Funds", url: "https://zerodha.com/varsity/module/personalfinance/" },
      { label: "Groww — SIP Calculator", url: "https://groww.in/calculators/sip-calculator" },
      { label: "Value Research — Fund Ratings", url: "https://www.valueresearchonline.com/funds/find-fund" }
    ]
  },
  {
    id: "etfs",
    emoji: "📊",
    title: "ETFs (Exchange Traded Funds)",
    tagline: "Index fund simplicity with stock flexibility.",
    sections: [
      {
        heading: "What is an ETF?",
        body: `An Exchange Traded Fund (ETF) is a basket of securities — stocks, bonds, commodities — that trades on the stock exchange like a regular share. It combines the diversification of a mutual fund with the trading flexibility of a stock.

India's most popular ETFs:
• NIFTYBEES — tracks Nifty 50 index.
• BANKBEES — tracks Bank Nifty index.
• GOLDBEES — tracks gold prices (hedging tool).
• JUNIORBEES — tracks Nifty Next 50 (mid-large cap).
• MON100 — tracks NASDAQ 100 (US tech exposure from India).`
      },
      {
        heading: "ETFs vs Mutual Funds",
        body: `| Feature          | ETF                    | Mutual Fund           |
|------------------|------------------------|-----------------------|
| Trading          | Real-time on exchange  | NAV at end of day     |
| Expense Ratio    | Very low (0.05–0.2%)   | Low–Medium (0.1–1.5%) |
| Minimum Invest   | Price of 1 unit (~₹50+)| ₹500 SIP              |
| Intraday Trading | Yes (like a stock)     | No                    |
| Active Mgmt      | No (passive/index)     | Often Yes             |

ETFs are ideal for cost-conscious investors who want simple, broad market exposure.`
      },
      {
        heading: "How to Use ETFs Strategically",
        body: `• Core-Satellite Approach: Put 70% of your portfolio in Nifty/Bank ETFs (core), and 30% in individual stocks (satellite).
• Tactical Allocation: Shift between Nifty ETF (bullish) and Gold ETF (defensive) based on market cycle.
• International Exposure: MON100 gives you exposure to Apple, Microsoft, Amazon without a US brokerage account.
• Intraday ETF Trading: ETFs like NIFTYBEES can be traded intraday on the exchange for short-term bets on the Nifty 50 direction.`
      }
    ],
    links: [
      { label: "NSE India — ETF List", url: "https://www.nseindia.com/market-data/exchange-traded-funds-etf" },
      { label: "Zerodha Varsity — ETF Module", url: "https://zerodha.com/varsity/chapter/exchange-traded-funds/" },
      { label: "ETF Research — India ETF Stats", url: "https://etfdb.com/" }
    ]
  },
  {
    id: "ipos",
    emoji: "🚀",
    title: "IPOs & Listings",
    tagline: "Invest in companies before they list.",
    sections: [
      {
        heading: "What is an IPO?",
        body: `An Initial Public Offering (IPO) is when a private company offers its shares to the general public for the first time by listing on a stock exchange (NSE or BSE). The IPO is typically managed by one or more investment banks (called Book Running Lead Managers or BRLMs).

The company files a DRHP (Draft Red Herring Prospectus) with SEBI, disclosing its financials, business model, risk factors, and the use of IPO proceeds. After SEBI approval, the IPO opens for public subscription.`
      },
      {
        heading: "How to Apply for an IPO",
        body: `1. IPO announces its Price Band (e.g. ₹400–₹425 per share).
2. You apply for a minimum of 1 Lot (a fixed bundle of shares, e.g. 35 shares = 1 lot).
3. You bid at a price within the band. Most retail investors bid at the "cut-off price" (maximum band) to maximise allotment chances.
4. Your bid amount is blocked in your bank account via ASBA (Application Supported by Blocked Amount) — the funds are not debited until allotment.
5. Basis of Allotment: If oversubscribed, shares are distributed via computerised lottery. Retail investors (investing <₹2 lakh) compete in their own category.
6. Listing Day: On the scheduled listing date, the stock begins trading. If demand exceeds supply, it lists at a premium (listing gains).`
      },
      {
        heading: "Evaluating IPOs",
        body: `Not every IPO is worth applying for. Key things to check:
• Valuation: Is the P/E at issue price reasonable vs listed peers?
• Business Quality: Does the company have a competitive moat, strong revenue growth, and positive cash flows?
• Promoter Background: Experienced management with skin in the game (not selling all their shares in the IPO).
• Use of Proceeds: Is the money raised going into business expansion, or just to pay off promoter debt?
• GMP (Grey Market Premium): An informal indicator of subscription demand. High GMP suggests strong listing gains, but it is not guaranteed.`
      },
      {
        heading: "Risks of IPO Investing",
        body: `• Overvalued IPOs: Many IPOs are priced at a premium, leaving little upside. If the company doesn't grow as projected, the stock can fall sharply post-listing.
• Lock-up Expiry: After 6 months, existing investors (VCs, promoters) can sell. This can pressure the stock price.
• Allotment Lottery: In oversubscribed IPOs, you may not get shares even if you applied.
• Listing Day Volatility: High GMP doesn't always equal a good listing; market conditions on listing day matter hugely.`
      }
    ],
    links: [
      { label: "Chittorgarh — IPO Calendar", url: "https://www.chittorgarh.com/report/ipo-open-soon-india/21/" },
      { label: "IPO Watch India — Live GMP", url: "https://ipowatchindia.com/" },
      { label: "SEBI — IPO Regulations", url: "https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=3&smid=0" },
      { label: "Zerodha Varsity — IPO Module", url: "https://zerodha.com/varsity/chapter/initial-public-offering-ipo/" }
    ]
  }
];

/* ── Quiz Data ───────────────────────────────────────────────────────────── */
const QUIZZES = {
  stocks: {
    title: "Delivery Trading Quiz",
    questions: [
      { q: "What does 'T+1 settlement' mean in delivery trading?", opts: ["Trades executed 1 hour after market open", "Shares credited to your Demat account 1 business day after trade date", "Tax paid within 1 month"], ans: 1 },
      { q: "What P/E ratio comparison tells you a stock might be undervalued?", opts: ["P/E much higher than industry peers", "P/E much lower than industry peers", "P/E equal to government bond yield"], ans: 1 },
      { q: "LTCG (Long Term Capital Gain) on equity is applicable after holding for:", opts: ["6 months", "3 years", "1 year"], ans: 2 },
    ]
  },
  intraday: {
    title: "Intraday Trading Quiz",
    questions: [
      { q: "VWAP stands for:", opts: ["Variable Weighted Asset Price", "Volume-Weighted Average Price", "Volatility-Weighted Asset Pricing"], ans: 1 },
      { q: "If a stock closes below VWAP throughout the day, the intraday bias is:", opts: ["Bullish", "Bearish", "Neutral"], ans: 1 },
      { q: "With 5× leverage, a 4% adverse move on a position results in how much loss on your blocked margin?", opts: ["4%", "10%", "20%"], ans: 2 },
    ]
  },
  shorting: {
    title: "Short Selling Quiz",
    questions: [
      { q: "In a short sell trade, which action do you perform FIRST?", opts: ["Buy shares", "Sell shares", "Block margin"], ans: 1 },
      { q: "What is a 'short squeeze'?", opts: ["A short position that makes a profit of 50%+", "Rapid price rise forcing short sellers to cover, driving price even higher", "A reduction in margin requirement"], ans: 1 },
      { q: "The maximum profit in a short sell position is:", opts: ["Unlimited", "100% (if stock goes to zero)", "Equal to the leverage applied"], ans: 1 },
    ]
  },
  mfs: {
    title: "Mutual Funds & SIP Quiz",
    questions: [
      { q: "Rupee Cost Averaging in SIP means:", opts: ["You always pay the same price per unit", "You buy more units when NAV is low and fewer when NAV is high", "Your returns are averaged over 10 years"], ans: 1 },
      { q: "ELSS mutual funds have a lock-in period of:", opts: ["1 year", "3 years", "5 years"], ans: 1 },
      { q: "A fund with an expense ratio of 0.1% is likely a:", opts: ["Actively managed fund", "Index Fund or ETF", "ELSS Fund"], ans: 1 },
    ]
  },
  etfs: {
    title: "ETFs Quiz",
    questions: [
      { q: "NIFTYBEES ETF tracks which index?", opts: ["Bank Nifty", "Nifty 50", "Nifty Next 50"], ans: 1 },
      { q: "Compared to actively managed mutual funds, ETFs typically have:", opts: ["Higher expense ratios", "Lower expense ratios", "No expense ratio at all"], ans: 1 },
      { q: "Can ETFs be traded intraday like stocks?", opts: ["No, they settle at end-of-day NAV only", "Yes, they trade on the exchange in real time", "Only on Fridays"], ans: 1 },
    ]
  },
  ipos: {
    title: "IPOs & Listings Quiz",
    questions: [
      { q: "What is ASBA in an IPO application?", opts: ["A document confirming allotment", "Application Supported by Blocked Amount — funds are blocked not debited until allotment", "Annual Stock Bidding Amount"], ans: 1 },
      { q: "Which document must a company file with SEBI before an IPO?", opts: ["DRHP (Draft Red Herring Prospectus)", "P&L Statement for media", "Broker Commission Agreement"], ans: 0 },
      { q: "GMP in IPO context stands for:", opts: ["Gross Market Premium", "Grey Market Premium (informal demand indicator)", "Government Market Price"], ans: 1 },
    ]
  }
};

/* ── Challenge Config ────────────────────────────────────────────────────── */
const CHALLENGES = [
  { key: "deliveryTrade", label: "Buy a Delivery Stock", desc: "Execute your first long-term stock purchase.", icon: "📈" },
  { key: "intradayTrade", label: "Complete an Intraday Trade", desc: "Open and close a LONG or SHORT position same day.", icon: "⚡" },
  { key: "sipStart",      label: "Start a Mutual Fund SIP", desc: "Create an active SIP to practice regular saving.", icon: "🏦" },
  { key: "ipoBid",        label: "Bid in an IPO", desc: "Apply for at least 1 lot of an open IPO.", icon: "🚀" },
  { key: "quizChamp",     label: "Academy Quiz Champion", desc: "Pass all 6 topic quizzes with 100% score.", icon: "🏆" },
];

/* ── Main Component ──────────────────────────────────────────────────────── */
const LearningHub = () => {
  const [activeTab, setActiveTab] = useState("GUIDES");
  const [selectedGuide, setSelectedGuide] = useState(GUIDES[0]);
  const [expandedSection, setExpandedSection] = useState(null);
  const [activeQuizKey, setActiveQuizKey] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizPassed, setQuizPassed] = useState(false);
  const [claimedQuizzes, setClaimedQuizzes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("claimedQuizzes") || "{}"); } catch { return {}; }
  });
  const [challengeProgress, setChallengeProgress] = useState({ deliveryTrade: false, intradayTrade: false, sipStart: false, ipoBid: false, quizChamp: false });

  const { showToast } = useToast();
  const { updateBalance } = useAuth();

  useEffect(() => {
    api.get("/mutual-funds/portfolio").then(({ data }) => {
      setChallengeProgress(p => ({ ...p, sipStart: data.sips?.length > 0 }));
    }).catch(() => {});
    api.get("/ipos/bids").then(({ data }) => {
      setChallengeProgress(p => ({ ...p, ipoBid: data.length > 0 }));
    }).catch(() => {});
    api.get("/portfolio").then(({ data }) => {
      setChallengeProgress(p => ({ ...p, deliveryTrade: (data.holdings?.length || 0) > 0 }));
    }).catch(() => {});
    api.get("/intraday/positions").then(({ data }) => {
      setChallengeProgress(p => ({ ...p, intradayTrade: data.length > 0 }));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const allPassed = Object.keys(QUIZZES).every(k => claimedQuizzes[k]);
    setChallengeProgress(p => ({ ...p, quizChamp: allPassed }));
  }, [claimedQuizzes]);

  const handleStartQuiz = (key) => { setActiveQuizKey(key); setQuizAnswers({}); setQuizPassed(false); };

  const handleSubmitQuiz = () => {
    const quiz = QUIZZES[activeQuizKey];
    const correct = quiz.questions.every((q, i) => quizAnswers[i] === q.ans);
    if (correct) { setQuizPassed(true); showToast("🎉 Perfect Score!", "success"); }
    else { showToast(`❌ Incorrect answers — review the guide and try again!`, "error"); }
  };

  const handleClaimReward = async () => {
    try {
      const { data } = await api.post("/portfolio/quiz-reward");
      updateBalance(data.balance);
      showToast(data.message, "success");
      const updated = { ...claimedQuizzes, [activeQuizKey]: true };
      setClaimedQuizzes(updated);
      localStorage.setItem("claimedQuizzes", JSON.stringify(updated));
      setActiveQuizKey(null);
    } catch (err) {
      showToast(err.response?.data?.message || "Already claimed or error", "error");
    }
  };

  const completedCount = Object.values(challengeProgress).filter(Boolean).length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🎓 Investing Academy</h1>
          <p className="page-subtitle">In-depth guides on every investment instrument, interactive quizzes, and practice milestones.</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "0" }}>
        {[["GUIDES", "📚 Guides"], ["QUIZZES", "🧠 Quizzes"], ["CHALLENGES", "🏆 Challenges"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => { setActiveTab(key); if (key === "QUIZZES") setActiveQuizKey(null); }}
            style={{
              padding: "0.6rem 1.25rem", fontSize: "0.82rem", fontWeight: 600,
              background: "none", border: "none", cursor: "pointer",
              color: activeTab === key ? "var(--text-primary)" : "var(--text-dim)",
              borderBottom: activeTab === key ? "2px solid var(--accent-purple)" : "2px solid transparent",
              transition: "all 0.15s"
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── GUIDES TAB ── */}
      {activeTab === "GUIDES" && (
        <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "1.5rem", alignItems: "start" }}>
          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {GUIDES.map((g) => (
              <button
                key={g.id}
                onClick={() => { setSelectedGuide(g); setExpandedSection(null); }}
                style={{
                  width: "100%", textAlign: "left", padding: "0.85rem 1rem",
                  borderRadius: "10px", border: "1px solid",
                  borderColor: selectedGuide?.id === g.id ? "rgba(124,127,255,0.4)" : "rgba(255,255,255,0.05)",
                  background: selectedGuide?.id === g.id ? "rgba(124,127,255,0.08)" : "rgba(255,255,255,0.01)",
                  cursor: "pointer", transition: "all 0.15s"
                }}
              >
                <div style={{ fontSize: "1rem", marginBottom: "0.2rem" }}>{g.emoji} <span style={{ fontWeight: 600, fontSize: "0.82rem", color: selectedGuide?.id === g.id ? "var(--text-primary)" : "var(--text-secondary)" }}>{g.title}</span></div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>{g.tagline}</div>
              </button>
            ))}
          </div>

          {/* Guide Content */}
          {selectedGuide && (
            <div className="trade-panel" style={{ margin: 0, padding: "2rem" }}>
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{selectedGuide.emoji}</div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "0.25rem" }}>{selectedGuide.title}</h2>
                <p style={{ color: "var(--text-dim)", fontSize: "0.85rem" }}>{selectedGuide.tagline}</p>
              </div>

              {/* Accordion sections */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2rem" }}>
                {selectedGuide.sections.map((sec, i) => (
                  <div key={i} style={{ border: "1px solid rgba(255,255,255,0.06)", borderRadius: "10px", overflow: "hidden" }}>
                    <button
                      onClick={() => setExpandedSection(expandedSection === i ? null : i)}
                      style={{
                        width: "100%", textAlign: "left", padding: "1rem 1.25rem",
                        background: expandedSection === i ? "rgba(124,127,255,0.06)" : "rgba(0,0,0,0.2)",
                        border: "none", cursor: "pointer",
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        color: "var(--text-primary)", fontWeight: 600, fontSize: "0.88rem",
                        transition: "background 0.15s"
                      }}
                    >
                      {sec.heading}
                      {expandedSection === i ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>
                    {expandedSection === i && (
                      <div style={{ padding: "1.25rem 1.5rem", background: "rgba(0,0,0,0.15)" }}>
                        {sec.body.split("\n").map((line, j) => (
                          line.trim() ? (
                            <p key={j} style={{ fontSize: "0.85rem", lineHeight: 1.75, color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                              {line}
                            </p>
                          ) : <br key={j} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* External links */}
              <div style={{ borderTop: "1px dashed rgba(255,255,255,0.06)", paddingTop: "1.25rem" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.75rem" }}>
                  📎 Further Reading & Resources
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                  {selectedGuide.links.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "0.35rem",
                        padding: "0.35rem 0.75rem", borderRadius: "20px",
                        border: "1px solid rgba(124,127,255,0.25)", background: "rgba(124,127,255,0.05)",
                        color: "var(--accent-purple)", fontSize: "0.75rem", fontWeight: 500,
                        textDecoration: "none", transition: "all 0.15s"
                      }}
                    >
                      <ExternalLink size={11} /> {link.label}
                    </a>
                  ))}
                </div>
              </div>

              {/* CTA: Take quiz */}
              <div style={{ marginTop: "1.5rem", background: "rgba(124,127,255,0.04)", border: "1px solid rgba(124,127,255,0.1)", borderRadius: "10px", padding: "1rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.2rem" }}>Ready to test yourself?</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>Score 100% to earn ₹1,000 virtual cash</div>
                </div>
                <button
                  className="btn-primary"
                  style={{ padding: "0.4rem 1rem", fontSize: "0.78rem" }}
                  onClick={() => { setActiveTab("QUIZZES"); handleStartQuiz(selectedGuide.id); }}
                >
                  Take Quiz →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── QUIZZES TAB ── */}
      {activeTab === "QUIZZES" && (
        <div>
          {!activeQuizKey ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.25rem" }}>
              {Object.entries(QUIZZES).map(([key, quiz]) => {
                const guide = GUIDES.find(g => g.id === key);
                const claimed = claimedQuizzes[key];
                return (
                  <div key={key} className="mover-card" style={{ padding: "1.5rem", borderTop: "2px solid var(--accent-purple)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                      <div>
                        <div style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>{guide?.emoji}</div>
                        <h3 style={{ fontSize: "0.95rem", fontWeight: 700, margin: 0 }}>{quiz.title}</h3>
                      </div>
                      {claimed && <CheckCircle size={18} style={{ color: "var(--accent-green)", flexShrink: 0 }} />}
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: "1.25rem" }}>
                      {claimed ? "✓ Reward claimed." : `${quiz.questions.length} questions · Score 100% to earn ₹1,000 cash`}
                    </p>
                    <button
                      className={claimed ? "btn-secondary" : "btn-primary"}
                      style={{ width: "100%", padding: "0.45rem", fontSize: "0.8rem" }}
                      onClick={() => handleStartQuiz(key)}
                    >
                      {claimed ? "Review Answers" : "Start Quiz"}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="trade-panel" style={{ maxWidth: "620px", margin: "0 auto", padding: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--accent-purple)" }}>QUIZ</span>
                  <h3 style={{ margin: "0.2rem 0 0", fontSize: "1rem" }}>{QUIZZES[activeQuizKey].title}</h3>
                </div>
                <button onClick={() => setActiveQuizKey(null)} style={{ background: "none", border: "none", color: "var(--text-dim)", cursor: "pointer", fontSize: "0.8rem" }}>← Back</button>
              </div>

              {QUIZZES[activeQuizKey].questions.map((q, qi) => (
                <div key={qi} style={{ marginBottom: "1.75rem" }}>
                  <p style={{ fontSize: "0.88rem", fontWeight: 600, marginBottom: "0.75rem", color: "var(--text-primary)" }}>
                    {qi + 1}. {q.q}
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {q.opts.map((opt, oi) => {
                      const selected = quizAnswers[qi] === oi;
                      const isCorrect = quizPassed && oi === q.ans;
                      return (
                        <button
                          key={oi}
                          disabled={quizPassed}
                          onClick={() => !quizPassed && setQuizAnswers(a => ({ ...a, [qi]: oi }))}
                          style={{
                            textAlign: "left", padding: "0.7rem 1rem", borderRadius: "8px",
                            border: `1px solid ${isCorrect ? "var(--accent-green)" : selected ? "var(--accent-purple)" : "rgba(255,255,255,0.06)"}`,
                            background: isCorrect ? "rgba(0,230,118,0.06)" : selected ? "rgba(124,127,255,0.08)" : "rgba(0,0,0,0.2)",
                            color: isCorrect ? "var(--accent-green)" : selected ? "var(--text-primary)" : "var(--text-secondary)",
                            cursor: quizPassed ? "default" : "pointer", fontSize: "0.82rem", transition: "all 0.15s"
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {!quizPassed ? (
                <button
                  className="btn-primary"
                  style={{ width: "100%", padding: "0.65rem" }}
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(quizAnswers).length < QUIZZES[activeQuizKey].questions.length}
                >
                  Submit Answers
                </button>
              ) : (
                <div style={{ textAlign: "center", borderTop: "1px dashed rgba(255,255,255,0.06)", paddingTop: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", color: "var(--accent-green)", fontWeight: 700, fontSize: "1rem", marginBottom: "1rem" }}>
                    <Sparkles size={18} /> Perfect Score! All Correct.
                  </div>
                  {claimedQuizzes[activeQuizKey] ? (
                    <p style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>Reward already claimed for this quiz.</p>
                  ) : (
                    <button
                      className="btn-primary"
                      style={{ padding: "0.6rem 2rem", background: "linear-gradient(135deg, #00E676, #00C853)", fontSize: "0.9rem" }}
                      onClick={handleClaimReward}
                    >
                      🏆 Claim ₹1,000 Learning Reward
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── CHALLENGES TAB ── */}
      {activeTab === "CHALLENGES" && (
        <div style={{ maxWidth: "680px" }}>
          {/* Progress */}
          <div className="trade-panel" style={{ padding: "1.75rem", marginBottom: "1.5rem", display: "flex", gap: "1.5rem", alignItems: "center" }}>
            <div style={{ position: "relative", width: "70px", height: "70px", borderRadius: "50%", background: "rgba(124,127,255,0.1)", border: "2px solid var(--accent-purple)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Trophy size={28} style={{ color: "var(--accent-purple)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: "0 0 0.3rem", fontSize: "1rem", fontWeight: 700 }}>Practice Milestones</h3>
              <p style={{ color: "var(--text-dim)", fontSize: "0.78rem", margin: "0 0 0.75rem" }}>Complete real trades on this platform to unlock badges.</p>
              <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ width: `${(completedCount / 5) * 100}%`, height: "100%", background: "linear-gradient(90deg, var(--accent-purple), var(--accent-green))", borderRadius: "4px", transition: "width 0.4s" }} />
              </div>
              <span style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "0.3rem", display: "block", textAlign: "right" }}>{completedCount}/5 Milestones</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {CHALLENGES.map(item => {
              const done = challengeProgress[item.key];
              return (
                <div key={item.key} className="mover-card" style={{ padding: "1rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: `4px solid ${done ? "var(--accent-green)" : "rgba(255,255,255,0.05)"}` }}>
                  <div style={{ display: "flex", gap: "0.85rem", alignItems: "center" }}>
                    <span style={{ fontSize: "1.4rem" }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", textDecoration: done ? "line-through" : "none", opacity: done ? 0.6 : 1 }}>{item.label}</div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>{item.desc}</div>
                    </div>
                  </div>
                  {done
                    ? <span style={{ background: "rgba(0,230,118,0.1)", color: "var(--accent-green)", border: "1px solid rgba(0,230,118,0.2)", borderRadius: "20px", padding: "0.2rem 0.65rem", fontSize: "0.68rem", fontWeight: 700 }}>✓ DONE</span>
                    : <span style={{ background: "rgba(255,255,255,0.03)", color: "var(--text-dim)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "20px", padding: "0.2rem 0.65rem", fontSize: "0.68rem" }}>🔒</span>
                  }
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningHub;
