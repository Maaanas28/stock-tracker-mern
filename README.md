<div align="center">

# 📈 StockTracker

### A real-time paper trading simulator built on the MERN stack

**Live markets · AI-powered insights · Candlestick charts · Limit orders · Leaderboard**

[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io)

</div>

---

## 🧠 What is StockTracker?

StockTracker is a full-stack paper trading simulator focused on the **Nifty 50** Indian stock market. Users sign up, choose a broker, receive ₹10,000 in virtual funds, and practice buying and selling real stocks using live market data — with zero financial risk.

The platform is designed to feel like a real trading app: live-ticking prices, professional candlestick charts, a limit order system that auto-fills when prices hit your target, AI-generated portfolio insights, and a competitive leaderboard.

> Built as a serious portfolio project to demonstrate full-stack engineering across real-time systems, AI integration, financial data pipelines, and modern UI/UX.

---

## ✨ Features

### 🔴 Live & Real-Time
- **WebSocket price streaming** via Socket.IO — prices update every 5 seconds across all pages simultaneously without any page refresh
- **Live P&L** — portfolio value and profit/loss recalculate in real time as prices tick
- **Price alerts** — set a target price above or below current; browser notification fires the moment it's hit
- **Limit order auto-fill** — pending limit orders are checked against every price tick and filled automatically

### 📊 Trading
- **Market orders** — instant buy/sell at current live price
- **Limit orders** — place an order at a specific price, auto-filled by the price streamer
- **Atomic transactions** — balance deduction, portfolio update, and transaction log happen together; partial failures roll back
- **Sell validation** — can't sell more shares than you hold; quantity is checked server-side
- **Add funds** — top up your virtual wallet at any time

### 📈 Charts & Data
- **Candlestick charts** using TradingView's `lightweight-charts` library — OHLC data from Yahoo Finance
- **Timeframe tabs** — 1D, 1W, 1M, 3M, 1Y with correct interval mapping
- **Line chart mode** — toggle between candlestick and area chart per preference
- **Mini sparklines** on every stock row in the Markets page
- **Portfolio performance AreaChart** — 7-day wealth history from hourly snapshots
- **Allocation pie chart** — donut chart showing % split across holdings

### 🤖 AI Features (Groq — Llama 3.3 70B)
- **Portfolio insights** — AI reads your holdings and generates a plain-English analysis: diversification assessment, risk concentration, and one actionable observation
- **Stock analysis** — on any stock details page, AI summarizes the financials (PE ratio, EPS growth, revenue trend) in plain English for a beginner investor
- **AI chat widget** — floating bottom-right chat assistant; context-aware (knows what page you're on and what stock you're viewing); answers questions about trading concepts, the app, and your portfolio

### 🏆 Social & Gamification
- **Leaderboard** — ranks all users by total portfolio value (cash + stock holdings); top 3 get gold/silver/bronze styling; your own row is highlighted; 60-second server-side cache for performance
- **Watchlist** — star any stock to track it without buying; live prices update on the watchlist page

### 🔐 Auth & Accounts
- **JWT authentication** — stateless, token stored in localStorage, sent as Bearer header on every protected request
- **Broker selection** — choose from Zerodha, Groww, or Upstox on signup; broker user count increments
- **Profile page** — initials avatar, account stats, change password
- **Forgot password** — token-based self-service reset flow
- **Admin dashboard** — manage users, stocks, brokers; trigger manual price refresh

### 🎨 UI/UX
- **Dark glassmorphism design** — `rgba` backgrounds, `backdrop-filter: blur`, subtle border glows, neon green accents
- **3D rotating globe** on landing page built with Three.js via `@react-three/fiber` and `@react-three/drei`
- **Animated stock ticker tape** scrolling live Nifty 50 prices across the hero section
- **Command palette** — `Cmd+K` / `Ctrl+K` opens a keyboard-driven search across all stocks and pages
- **Skeleton loaders** — shimmer placeholders on every page while data loads
- **Framer Motion page transitions** — smooth fade + slide between routes
- **Dark/light theme toggle** — persists in localStorage
- **Shareable portfolio card** — generates and downloads a PNG of your portfolio stats using `html2canvas`
- **Responsive** — works on mobile and tablet

---

## 🏗️ Architecture

```
stock-tracker-mern/
├── server/                        # Node.js + Express backend
│   └── src/
│       ├── index.js               # Express app + Socket.IO server
│       ├── config/db.js           # MongoDB connection
│       ├── middleware/auth.js     # JWT protect + adminOnly middleware
│       ├── models/                # Mongoose schemas
│       │   ├── User.js
│       │   ├── Stock.js
│       │   ├── Broker.js
│       │   ├── Portfolio.js
│       │   ├── PortfolioHistory.js
│       │   ├── Transaction.js
│       │   ├── Order.js           # Limit orders
│       │   ├── Alert.js           # Price alerts
│       │   ├── Watchlist.js
│       │   ├── Financial.js
│       │   └── MarketAnalysis.js
│       ├── routes/                # Express routers
│       ├── controllers/           # Business logic
│       ├── services/
│       │   ├── yfinanceService.js # Yahoo Finance API wrapper
│       │   ├── priceStreamer.js   # WebSocket price broadcast loop
│       │   └── aiService.js       # Groq API wrapper
│       └── jobs/
│           └── updatePrices.js    # Hourly cron price sync
│
└── client/                        # React + Vite frontend
    └── src/
        ├── App.jsx                # Routes + providers
        ├── context/
        │   ├── AuthContext.jsx    # JWT auth state
        │   ├── SocketContext.jsx  # Live price map via WebSocket
        │   ├── ThemeContext.jsx   # Dark/light toggle
        │   └── ToastContext.jsx   # Global toast notifications
        ├── pages/
        │   ├── Landing.jsx        # Public landing page (3D globe)
        │   ├── AuthPage.jsx       # Split-panel login/signup
        │   ├── Dashboard.jsx      # Portfolio overview + AI insights
        │   ├── BuyStocks.jsx      # Markets page
        │   ├── StockDetails.jsx   # Candlestick chart + AI analysis
        │   ├── Portfolio.jsx      # Holdings + pie chart
        │   ├── TransactionHistory.jsx
        │   ├── Orders.jsx         # Limit orders
        │   ├── Watchlist.jsx
        │   ├── Leaderboard.jsx
        │   ├── Profile.jsx
        │   └── AdminDashboard.jsx
        └── components/
            ├── GlobeScene.jsx     # Three.js globe
            ├── TickerTape.jsx     # Scrolling stock ticker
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
| POST | `/signup` | Register user, select broker, set starting balance |
| POST | `/login` | Authenticate, return JWT |
| POST | `/logout` | Stateless logout |
| GET | `/me` | Get current user profile (protected) |
| POST | `/change-password` | Change password (protected) |
| POST | `/forgot-password` | Generate reset token |
| POST | `/reset-password` | Reset password using token |

### Portfolio — `/api/portfolio`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Holdings with live P&L (protected) |
| GET | `/allocation` | % allocation per stock (protected) |
| GET | `/history` | Portfolio value snapshots (protected) |
| POST | `/add-funds` | Top up virtual balance (protected) |

### Stocks — `/api/stocks`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | All stocks |
| GET | `/:ticker` | Stock details + OHLC + financials + AI |
| GET | `/high` | Stocks near 52-week high |
| GET | `/low` | Stocks near 52-week low |
| GET | `/top-movers` | 7-day % change sorted |
| GET | `/highest-eps` | Highest EPS growth |
| POST | `/filter` | Filter by PE / EPS range |

### Transactions — `/api/transactions`
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/buy` | Market buy — deduct balance, update portfolio |
| POST | `/sell` | Market sell — credit balance, reduce portfolio |
| GET | `/history` | Transaction log (protected) |

### Orders — `/api/orders`
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/limit` | Place limit order, reserve funds |
| DELETE | `/:id` | Cancel order, refund BUY reservation |
| GET | `/pending` | Active pending orders |
| GET | `/history` | All orders |

### Alerts — `/api/alerts`
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/` | Create price alert |
| GET | `/` | List user alerts |
| DELETE | `/:id` | Delete alert |

### AI — `/api/ai`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/portfolio-insights` | AI analysis of holdings |
| POST | `/stock-analysis` | AI summary of stock financials |
| POST | `/chat` | Chat assistant with page context |

### Others
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/brokers` | List brokers (for signup dropdown) |
| GET | `/api/leaderboard` | Top 20 traders by portfolio value |
| GET/POST/DELETE | `/api/watchlist/:ticker` | Manage watchlist |
| POST | `/api/admin/update-prices` | Manual price refresh (admin) |

---

## ⚙️ How It Works — Key Technical Details

### WebSocket Price Streaming
The server runs a `setInterval` loop every 5 seconds. On each tick:
1. Fetches live quotes for all Nifty 50 tickers in a single batch call to `yahoo-finance2`
2. Updates each Stock document in MongoDB
3. Emits `priceUpdate` events via Socket.IO to all connected clients
4. Checks all pending limit orders — fills any where the condition is met
5. Checks all active price alerts — triggers any where the condition is met

If Yahoo Finance returns a 429 rate-limit error, the streamer falls back to a ±0.4% random walk on the last known price so prices keep ticking during the demo.

On the client, `SocketContext` maintains a `prices` map keyed by ticker. Every component that displays a price reads from this map instead of re-fetching from the API, so the entire UI stays in sync.

### Atomic Buy/Sell
The transaction controller uses a utility (`dbUtils.js`) that attempts MongoDB sessions (ACID transactions) when a replica set is available, and falls back to sequential `await` saves on standalone MongoDB. Either way:
1. Validate balance (buy) or holdings (sell)
2. Deduct/credit user balance
3. Upsert portfolio entry, recalculate average price on buy
4. Insert transaction record
5. If any step fails, reverse completed steps

### Limit Order Auto-Fill
When the price streamer updates a stock price, it queries `Order.find({ stock_ticker, status: "PENDING" })`. For each pending order, it checks:
- BUY limit: `currentPrice <= limitPrice` → fill
- SELL limit: `currentPrice >= limitPrice` → fill

On fill: updates portfolio, credits/debits balance, marks order as `FILLED`, emits `orderFilled` socket event to the user's private room. Users join their own room on connect via `socket.emit("joinRoom", userId)`.

### AI Integration
All AI calls go through `aiService.js` which wraps the Groq SDK. The model is `llama-3.3-70b-versatile`. Three prompt types:
- **Portfolio insights**: sends holdings array with quantities and current prices; asks for diversification analysis
- **Stock analysis**: sends yearly/quarterly financials + market analysis data; asks for plain-English summary
- **Chat**: sends the user's message + current page context; responds conversationally

All prompts explicitly instruct the model not to give specific buy/sell financial advice — framed as educational observations only.

### Portfolio History
The hourly cron job (`node-cron`) runs after price updates. For every user, it computes `cash_balance + sum(holding.quantity * current_price)` and writes a `PortfolioHistory` document. The Dashboard AreaChart fetches the last 30 snapshots and plots total value over time.

### Leaderboard
On each `GET /api/leaderboard` request, the server computes total portfolio value for every user (same formula as portfolio history), sorts descending, returns top 20 with rank, display name (first name only), total value, and percentage gain vs the ₹10,000 starting balance. A 60-second in-memory cache (`let cache = null; let cacheTime = 0`) prevents recomputing on every request.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Groq API key (free at [console.groq.com](https://console.groq.com))

### 1. Clone the repository
```bash
git clone https://github.com/Maaanas28/stock-tracker-mern.git
cd stock-tracker-mern
```

### 2. Install dependencies
```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 3. Configure environment variables
```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stock-tracker
JWT_SECRET=your_long_random_secret_here
GROQ_API_KEY=your_groq_api_key_here
STARTING_BALANCE=10000
```

> **MongoDB Atlas (recommended):** Replace `MONGODB_URI` with your Atlas connection string. Atlas supports replica sets by default, enabling full ACID transactions.

> **Local MongoDB:** Start with `mongod --replSet rs0` and run `rs.initiate()` in mongosh for replica set support. Standalone MongoDB also works — the app falls back to sequential operations automatically.

### 4. Seed the database
```bash
cd server
node scripts/seed.js
```
This creates 3 brokers (Zerodha, Groww, Upstox) and seeds the Nifty 50 stock list.

### 5. Run the application

Terminal 1 — Backend:
```bash
cd server
npm run dev
```
Server starts at `http://localhost:5000`

Terminal 2 — Frontend:
```bash
cd client
npm run dev
```
Client starts at `http://localhost:5173`

### 6. Create an admin account
Sign up normally through the app, then run:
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
| `JWT_SECRET` | ✅ | Secret for signing JWT tokens — use a long random string |
| `GROQ_API_KEY` | ✅ | Groq API key for AI features ([console.groq.com](https://console.groq.com)) |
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
| date-fns | Timestamp formatting |

---

## 🧩 Design Decisions & Trade-offs

**Why no Redux?**
The app uses React Context for auth, socket prices, theme, and toasts. For this scale, Context avoids the boilerplate of Redux while keeping state accessible globally. The `SocketContext` price map is the most performance-sensitive piece — it updates every 5 seconds and re-renders price displays across the app.

**Why Groq instead of OpenAI?**
Groq's free tier provides fast inference for Llama 3.3 70B with no upfront cost, making it ideal for a portfolio project. The integration is OpenAI-compatible, so swapping to OpenAI or another provider is a one-line model string change.

**Why yahoo-finance2 instead of a paid data API?**
For a paper trading simulator, unofficial Yahoo Finance data is accurate enough and free. The rate-limit fallback (random walk simulation) ensures the demo always works even when Yahoo throttles requests — important for live demos and interviews.

**Why not MongoDB Atlas Search / aggregation pipeline for the leaderboard?**
The leaderboard computation (join users → portfolios → stocks) is done in application code with a 60-second cache. For the current scale this is simpler to understand and maintain. A production version would use an aggregation pipeline or a materialized view.

**Why sequential operations instead of MongoDB transactions?**
MongoDB ACID transactions require a replica set. To make the app work on any MongoDB setup (including local standalone), the buy/sell controller uses a `runInTransaction` utility that tries sessions first and falls back to sequential saves. The risk of partial failure on standalone is low given the simple two-document update pattern.

---

## 📸 Screenshots

| Page | Preview |
|------|---------|
| **Landing page** | ![Landing page](screenshots/landing.png) |
| **Auth page** | ![Auth page](screenshots/auth.png) |
| **Dashboard** | ![Dashboard](screenshots/dashboard.png) |
| **Markets page** | ![Markets page](screenshots/markets.png) |
| **Stock details** | ![Stock details](screenshots/stock-details.png) |
| **Portfolio** | ![Portfolio](screenshots/portfolio.png) |
| **Leaderboard** | ![Leaderboard](screenshots/leaderboard.png) |

---

## 🗺️ Roadmap

- [ ] Deploy to Railway (backend) + Vercel (frontend)
- [ ] Email notifications for price alerts
- [ ] Options trading simulation
- [ ] Mobile app (React Native)
- [ ] Export transaction history as CSV

---

## 📄 License

MIT License — feel free to fork and build on this.

---

<div align="center">
Built by <a href="https://github.com/Maaanas28">Manas</a> · Manipal Institute of Technology
</div>
