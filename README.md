<div align="center">

# 📈 StockTracker

### A full-stack Indian stock market paper trading simulator

**Real-time prices · Intraday MIS · Mutual Funds SIP · IPO Applications · AI Coach · Learning Hub**

[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io)

</div>

---

## 🧠 What is StockTracker?

StockTracker is a paper trading platform built specifically for the **Indian stock market (NSE/BSE)**. Sign up, choose a broker, get ₹10,000 in virtual funds, and practice every real-world investing strategy with zero financial risk.

It's not just a stock picker — it's a complete practice environment:
- **Delivery trading** (CNC) with candlestick charts and limit orders
- **Intraday trading** (MIS) with 5× leverage and auto square-off
- **Mutual fund SIPs** — browse funds, invest lump sum or start a monthly SIP
- **IPO applications** — apply for upcoming IPOs at their issue price
- **Investing Academy** — in-depth guides on every instrument, interactive quizzes, and virtual cash rewards
- **AI Investing Coach** — Groq-powered Llama 3.3 analysing your portfolio and answering questions in plain English

> Market hours are fully enforced: trading is blocked and prices freeze outside **09:15–15:30 IST, Monday–Friday**.

---

## ✨ Feature Overview

### 🔴 Live & Real-Time
- **WebSocket price streaming** — Socket.IO ticks every 5 seconds during market hours
- **Market hours enforcement** — prices freeze outside 09:15–15:30 IST Mon–Fri; a banner and "Closed" badge appear in the UI
- **Live P&L** — portfolio value and unrealised gains update in real time
- **Price alerts** — set above/below targets; browser notification fires when triggered
- **Limit order auto-fill** — pending orders checked on every tick, filled atomically

### 📊 Delivery Trading (CNC)
- **Market orders** — instant buy/sell at live price
- **Limit orders** — place at a target price; auto-filled by the streamer when price is hit
- **Atomic transactions** — balance, portfolio, and transaction log update together; failures roll back
- **Sell validation** — can't sell more shares than you hold; server-side checked
- **Add funds** — top up your virtual wallet at any time

### ⚡ Intraday Trading (MIS)
- **5× leverage** — control ₹5,000 of stock with just ₹1,000 margin
- **Long & Short positions** — profit on both rising and falling markets
- **Square-off** — close individual positions or square off all at once
- **MIS hours enforced** — new intraday positions blocked after 15:15 IST (real MIS cutoff); auto-close reminder at market end
- **Real-time P&L** — intraday P&L displayed live against entry price

### 🏦 Mutual Funds
- **Fund browser** — categorised by type (Equity, Debt, Hybrid, ELSS, Index)
- **Lump sum investment** — invest any amount at current NAV
- **SIP plans** — set up monthly systematic investment plans
- **Holdings tracker** — view current NAV, units held, current value, and unrealised gain

### 🚀 IPO Applications
- **Upcoming IPOs** — list of active IPOs with issue price, GMP, lot size, and timeline
- **Apply for IPO** — apply at issue price; allotment simulated; shares credited on listing
- **Listing gain simulation** — see how your IPO performs at listing

### 📈 Charts & Data
- **Candlestick charts** — TradingView `lightweight-charts` library with OHLC from Yahoo Finance
- **Timeframe tabs** — 1D, 1W, 1M, 3M, 1Y
- **Line chart toggle** — switch between candlestick and area view
- **Mini sparklines** — 7-day trend on every stock row in the Markets page
- **Portfolio AreaChart** — 7-day wealth history from hourly snapshots
- **Allocation donut chart** — % split across all holdings

### 🤖 AI Features (Groq — Llama 3.3 70B)
- **Portfolio Insights** — reads holdings, generates diversification analysis, risk concentration assessment, and one clear next action
- **Stock Analysis** — summarises PE ratio, EPS growth, revenue trend in plain English
- **AI Chat Widget** — floating assistant; context-aware (knows your page and holdings); answers questions about trading, your portfolio, and Indian markets
- All AI output is explicitly educational — no specific buy/sell recommendations

### 🎓 Investing Academy (Learning Hub)
Six full in-depth guides, each with expandable sections:
1. **Delivery / Cash Trading** — fundamentals, P&L calculation, fundamental analysis
2. **Intraday Trading** — MIS mechanics, candlestick patterns, risk management
3. **Short Selling** — mechanics, short squeezes, hedging
4. **Mutual Funds & SIP** — NAV, fund types, SIP compounding, ELSS tax saving
5. **ETFs** — difference from mutual funds, index ETFs, Nifty BeES
6. **IPOs & Listings** — GMP, lot sizes, allotment process, ASBA

Each guide links out to external resources (NSE, BSE, Zerodha Varsity, AMFI, SEBI, Chittorgarh, IPOWatch) and ends with an interactive quiz — score 100% to earn ₹1,000 virtual cash.

### 🏆 Social & Gamification
- **Leaderboard** — all users ranked by total portfolio value; top 3 get podium styling; your row highlighted; 60s server cache
- **Watchlist** — star stocks; live prices on the watchlist page
- **Quiz rewards** — earn virtual cash for completing learning modules

### 🔐 Auth & Accounts
- **JWT auth** — stateless; token in localStorage; Bearer header on every protected route
- **Broker selection** — choose Zerodha, Groww, or Upstox on signup
- **Profile page** — avatar, account stats, change password
- **Forgot password** — token-based self-service reset
- **Admin dashboard** — manage users, stocks, brokers; trigger manual price refresh

### 🎨 UI/UX
- **Dark glassmorphism design** — `rgba` backgrounds, `backdrop-filter: blur`, neon green accents
- **Market closed banner** — amber sticky bar appears below navbar outside trading hours
- **3D rotating globe** — Three.js / `@react-three/fiber` on the landing page
- **Animated ticker tape** — scrolling live Nifty 50 prices across the hero
- **Command palette** — `Cmd+K` / `Ctrl+K` keyboard-driven search across all stocks and pages
- **Skeleton loaders** — shimmer placeholders while data loads
- **Framer Motion page transitions** — smooth fade + slide between routes
- **Dark/light theme toggle** — persists in localStorage
- **Shareable portfolio card** — generates and downloads a PNG using `html2canvas`

---

## 🏗️ Architecture

```
stock-tracker-mern/
├── server/                          # Node.js + Express backend
│   └── src/
│       ├── index.js                 # Express app + Socket.IO server
│       ├── config/db.js             # MongoDB connection
│       ├── middleware/auth.js       # JWT protect + adminOnly middleware
│       ├── models/
│       │   ├── User.js
│       │   ├── Stock.js
│       │   ├── Broker.js
│       │   ├── Portfolio.js
│       │   ├── PortfolioHistory.js
│       │   ├── Transaction.js
│       │   ├── Order.js             # Limit orders
│       │   ├── Alert.js             # Price alerts
│       │   ├── Watchlist.js
│       │   ├── Financial.js
│       │   ├── MarketAnalysis.js
│       │   ├── IntradayPosition.js  # MIS positions
│       │   ├── MutualFund.js        # Fund catalogue
│       │   ├── MFHolding.js         # User's MF holdings
│       │   ├── SIPPlan.js           # Monthly SIP plans
│       │   └── IPO.js               # IPO listings + applications
│       ├── controllers/
│       │   ├── transactionsController.js   # Delivery buy/sell
│       │   ├── intradayController.js       # MIS trade/square-off
│       │   ├── mutualFundsController.js    # MF invest/SIP
│       │   ├── iposController.js           # IPO apply/allot
│       │   ├── ordersController.js         # Limit orders
│       │   ├── stocksController.js
│       │   ├── portfolioController.js
│       │   ├── aiController.js
│       │   ├── alertController.js
│       │   ├── watchlistController.js
│       │   ├── authController.js
│       │   ├── brokerController.js
│       │   ├── adminController.js
│       │   └── priceController.js
│       ├── services/
│       │   ├── yfinanceService.js   # Yahoo Finance API wrapper
│       │   ├── priceStreamer.js     # WebSocket price broadcast (market hours aware)
│       │   └── aiService.js         # Groq API wrapper
│       ├── utils/
│       │   ├── marketHours.js       # isMarketOpen(), isIntradayOpen() — IST aware
│       │   └── dbUtils.js           # Atomic transaction helper
│       └── jobs/
│           └── updatePrices.js      # Hourly cron (market hours gated)
│
└── client/                          # React 18 + Vite frontend
    └── src/
        ├── App.jsx                  # Routes + providers + MarketClosedBanner
        ├── context/
        │   ├── AuthContext.jsx      # JWT auth state
        │   ├── SocketContext.jsx    # Live price map + market status via WebSocket
        │   ├── ThemeContext.jsx     # Dark/light toggle
        │   └── ToastContext.jsx     # Global toast notifications
        ├── pages/
        │   ├── Landing.jsx          # Public landing page (3D globe + feature cards)
        │   ├── AuthPage.jsx         # Split-panel login/signup
        │   ├── Dashboard.jsx        # Portfolio overview + AI insights
        │   ├── BuyStocks.jsx        # Markets page (delivery)
        │   ├── StockDetails.jsx     # Candlestick chart + AI analysis
        │   ├── Portfolio.jsx        # Holdings + pie chart
        │   ├── IntradayTrading.jsx  # MIS positions + leverage trading
        │   ├── MutualFunds.jsx      # Fund browser + SIP management
        │   ├── IPOs.jsx             # IPO listings + apply
        │   ├── LearningHub.jsx      # 6 guides + quizzes + rewards
        │   ├── TransactionHistory.jsx
        │   ├── Orders.jsx           # Limit orders
        │   ├── Watchlist.jsx
        │   ├── Leaderboard.jsx
        │   ├── Profile.jsx
        │   └── AdminDashboard.jsx
        └── components/
            ├── Navbar.jsx           # Sticky nav with More dropdown + market status badge
            ├── GlobeScene.jsx       # Three.js globe
            ├── TickerTape.jsx       # Scrolling stock ticker
            ├── CandlestickChart.jsx
            ├── TradeModal.jsx
            ├── CommandPalette.jsx
            ├── AIChatWidget.jsx
            ├── PortfolioShareCard.jsx
            └── Skeleton.jsx
```

---

## 🔌 API Routes

### Auth — `/api/auth`
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/signup` | Register, select broker, receive ₹10,000 |
| POST | `/login` | Authenticate, return JWT |
| POST | `/logout` | Stateless logout |
| GET | `/me` | Current user profile (protected) |
| POST | `/change-password` | Change password (protected) |
| POST | `/forgot-password` | Generate reset token |
| POST | `/reset-password` | Reset via token |

### Transactions — `/api/transactions` *(market hours enforced)*
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/buy` | Delivery buy — market hours only |
| POST | `/sell` | Delivery sell — market hours only |
| GET | `/history` | Transaction log |

### Intraday — `/api/intraday` *(09:15–15:15 IST enforced)*
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/trade` | Open/close LONG or SHORT position with 5× leverage |
| GET | `/positions` | Active MIS positions |
| POST | `/square-off-all` | Close all intraday positions |

### Mutual Funds — `/api/mutual-funds`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | All funds catalogue |
| GET | `/holdings` | User's current MF holdings |
| POST | `/invest` | Lump sum purchase |
| POST | `/sip` | Start a monthly SIP |
| GET | `/sips` | User's active SIP plans |
| DELETE | `/sip/:id` | Cancel SIP |

### IPOs — `/api/ipos`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | All upcoming / active IPOs |
| POST | `/apply` | Apply for an IPO |
| GET | `/my-applications` | User's IPO application history |

### Stocks — `/api/stocks`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | All stocks |
| GET | `/:ticker` | Stock details + OHLC + financials |
| GET | `/high` | Stocks near 52-week high |
| GET | `/low` | Stocks near 52-week low |
| GET | `/top-movers` | 7-day % change sorted |
| GET | `/highest-eps` | Highest EPS growth |
| POST | `/filter` | Filter by PE / EPS range |

### Orders — `/api/orders`
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/limit` | Place limit order, reserve funds |
| DELETE | `/:id` | Cancel order, refund reservation |
| GET | `/pending` | Active pending orders |
| GET | `/history` | All orders |

### Portfolio — `/api/portfolio`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Holdings with live P&L |
| GET | `/allocation` | % allocation per stock |
| GET | `/history` | Value snapshots (for chart) |
| POST | `/add-funds` | Top up virtual balance |
| POST | `/quiz-reward` | Credit virtual cash for completed quiz |

### AI — `/api/ai`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/portfolio-insights` | AI analysis of holdings |
| POST | `/stock-analysis` | AI summary of stock financials |
| POST | `/chat` | Context-aware chat assistant |

### Others
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/brokers` | Broker list (public — for signup) |
| GET | `/api/leaderboard` | Top 20 traders (60s cache) |
| GET/POST/DELETE | `/api/watchlist/:ticker` | Manage watchlist |
| POST | `/api/alerts` | Create price alert |
| POST | `/api/admin/update-prices` | Manual price refresh (admin) |

---

## ⚙️ How It Works — Key Technical Details

### Market Hours Enforcement
`server/src/utils/marketHours.js` computes IST time using a UTC+5:30 offset (no timezone library needed). It exports:
- `isMarketOpen()` — true Mon–Fri 09:15–15:30 IST
- `isIntradayOpen()` — true Mon–Fri 09:15–15:15 IST (MIS cutoff)
- `marketStatusMessage()` — human-readable status string

The price streamer checks `isMarketOpen()` on every tick:
- **Market open** → fetch Yahoo Finance or simulate ±0.4% drift, update DB, emit `priceUpdate`
- **Market closed** → broadcast last known frozen prices, skip simulation and limit order processing

Both delivery and intraday controllers return `HTTP 400` with a plain-English message when called outside hours. The frontend receives a `marketStatus` socket event and shows an amber banner + "Closed" badge in the navbar.

### WebSocket Price Streaming
The server runs `setInterval` every 5 seconds during market hours:
1. Fetches live quotes via `yahoo-finance2`
2. Updates Stock documents in MongoDB
3. Emits `priceUpdate` to all connected clients
4. Checks pending limit orders — fills any where condition is met
5. Checks price alerts — triggers any that have been hit

If Yahoo Finance returns 429, the streamer falls back to a ±0.4% random walk simulation so the demo always looks live.

### Atomic Buy/Sell
Uses `runInTransaction()` — tries MongoDB sessions (ACID) when a replica set is available, falls back to sequential `await` saves on standalone MongoDB. Either way: validate → deduct/credit balance → upsert portfolio → insert transaction record → all or nothing.

### Intraday with Leverage
MIS positions use 5× leverage: buying ₹5,000 of stock requires only ₹1,000 margin. P&L is computed as `(currentPrice - entryPrice) × quantity` for LONG or `(entryPrice - currentPrice) × quantity` for SHORT. On square-off the margin is refunded plus/minus the P&L.

### Limit Order Auto-Fill
Every price tick: `Order.find({ stock_ticker, status: "PENDING" })`. For each:
- BUY: fill if `price ≤ limitPrice`
- SELL: fill if `price ≥ limitPrice`

On fill: portfolio + balance updated atomically, order marked `FILLED`, `orderFilled` socket event emitted to user's private room.

### AI Integration
All calls through `aiService.js` wrapping the Groq SDK (model: `llama-3.3-70b-versatile`):
- **Portfolio insights**: sends holdings with current prices → diversification + risk + one action
- **Stock analysis**: sends financials + market analysis → plain-English summary
- **Chat**: message + page context → conversational response

All prompts explicitly state the output is educational only, not financial advice.

### Portfolio History
Hourly cron (market-hours-gated) computes `cash + Σ(holding.qty × price)` for every user and writes a `PortfolioHistory` document. The Dashboard AreaChart plots the last 30 snapshots.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Groq API key — free at [console.groq.com](https://console.groq.com)

### 1. Clone

```bash
git clone https://github.com/Maaanas28/stock-tracker-mern.git
cd stock-tracker-mern
```

### 2. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Configure environment

```bash
cd server
cp .env.example .env
```

`server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stock-tracker
JWT_SECRET=your_long_random_secret_here
GROQ_API_KEY=your_groq_api_key_here
STARTING_BALANCE=10000
```

> **MongoDB Atlas (recommended):** Replace `MONGODB_URI` with your Atlas connection string. Atlas replica sets enable full ACID transactions.
>
> **Local MongoDB:** Run `mongod --replSet rs0` and `rs.initiate()` in mongosh for replica set support. Standalone also works — app falls back automatically.

### 4. Seed the database

```bash
cd server
node scripts/seed.js
```

Creates 3 brokers, seeds Nifty 50 stock list, and populates IPO and mutual fund catalogues.

### 5. Run

Terminal 1 — Backend:
```bash
cd server && npm run dev
# → http://localhost:5000
```

Terminal 2 — Frontend:
```bash
cd client && npm run dev
# → http://localhost:5173
```

### 6. Make yourself admin (optional)

```bash
mongosh
use stock-tracker
db.users.updateOne({ email: "your@email.com" }, { $set: { is_admin: true } })
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Long random string for JWT signing |
| `GROQ_API_KEY` | ✅ | Groq API key — [console.groq.com](https://console.groq.com) |
| `PORT` | Optional | Server port (default: 5000) |
| `STARTING_BALANCE` | Optional | Virtual starting funds in ₹ (default: 10000) |

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database + ODM |
| Socket.IO | Real-time WebSocket price streaming |
| JSON Web Tokens | Stateless authentication |
| bcryptjs | Password hashing |
| yahoo-finance2 | Live stock quotes + OHLC history |
| groq-sdk | AI model inference (Llama 3.3 70B) |
| node-cron | Hourly price sync job |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 + Vite | UI framework + dev server |
| React Router v6 | Client-side routing |
| Socket.IO Client | WebSocket price subscriptions |
| Recharts | Portfolio AreaChart + Pie chart + sparklines |
| lightweight-charts | TradingView-grade candlestick charts |
| Three.js + R3F | 3D rotating globe on landing page |
| Framer Motion | Page transitions + scroll animations |
| html2canvas | Portfolio card PNG export |
| axios | HTTP client with JWT interceptor |
| lucide-react | Icon library |

---

## 🧩 Design Decisions & Trade-offs

**Why no Redux?**
React Context handles auth, socket prices, theme, and toasts cleanly at this scale. The `SocketContext` price map updates every 5 seconds — Context is fast enough for this pattern with memoised selectors.

**Why enforce market hours in the backend instead of just the frontend?**
Frontend checks are trivially bypassable (e.g. direct API calls with a JWT). The market hours guard in each controller means the rule is truly enforced regardless of how the API is called.

**Why Groq instead of OpenAI?**
Groq's free tier provides fast inference for Llama 3.3 70B at no cost — ideal for a portfolio project. The integration is OpenAI-compatible; swapping providers is a one-line change.

**Why yahoo-finance2 instead of a paid data API?**
For paper trading, unofficial Yahoo Finance data is accurate enough and free. The ±0.4% random walk fallback ensures the demo always works even when Yahoo rate-limits requests.

**Why application-code leaderboard instead of an aggregation pipeline?**
The join (users → portfolios → stocks) is simple enough to do in JS with a 60-second cache. A production version would use a MongoDB aggregation pipeline or a materialised view.

---

## 🗺️ What's Left / Possible Next Steps

These features are **not yet implemented** and represent natural next steps:

- [ ] **Deploy** — Railway (backend) + Vercel (frontend) + MongoDB Atlas
- [ ] **Real SIP execution** — a monthly cron that actually executes pending SIP plans at NAV
- [ ] **IPO allotment lottery** — simulate real subscription-based allotment (oversubscribed → partial/no allotment)
- [ ] **Email notifications** — alerts, SIP confirmations, order fills via SMTP / Resend
- [ ] **Options trading** — CE/PE contracts simulation
- [ ] **CSV export** — download transaction history
- [ ] **Mobile app** — React Native with the same backend

---

## 📄 License

MIT — fork and build freely.

---

<div align="center">
Built by <a href="https://github.com/Maaanas28">Manas</a> · Manipal Institute of Technology
</div>
