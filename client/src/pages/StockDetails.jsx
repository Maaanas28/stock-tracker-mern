import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Sparkles, RefreshCw } from "lucide-react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";
import CandlestickChart from "../components/CandlestickChart";
import { SkeletonChart, SkeletonStatGrid } from "../components/Skeleton";

const RANGES = ["1d", "1w", "1m", "3m", "1y"];

const StockDetails = () => {
  const { ticker }    = useParams();
  const [data, setData]       = useState(null);
  const [range, setRange]     = useState("1y");
  const [chartType, setChartType] = useState("candlestick");
  const [chartLoading, setChartLoading] = useState(false);
  const [qty, setQty]         = useState("");
  const [tradeFeedback, setTradeFeedback] = useState(null);
  const [isWatched, setIsWatched] = useState(false);
  const [aiAnalysis, setAiAnalysis]   = useState(null);
  const [aiLoading, setAiLoading]     = useState(false);
  const [alertPrice, setAlertPrice] = useState("");
  const [alertDir, setAlertDir] = useState("above");
  const [alerts, setAlerts] = useState([]);
  const [alertLoading, setAlertLoading] = useState(false);
  const [productType, setProductType] = useState("DELIVERY");
  const [intradayMode, setIntradayMode] = useState("LONG");
  const [orderType, setOrderType] = useState("MARKET");
  const [limitPrice, setLimitPrice] = useState("");
  const { showToast }   = useToast();
  const { prices }      = useSocket();
  const { updateBalance } = useAuth();

  useEffect(() => {
    const live = prices[ticker.toUpperCase()];
    const basePrice = live?.price ?? data?.stock?.price;
    if (basePrice && !limitPrice) {
      setLimitPrice(basePrice.toFixed(2));
    }
  }, [data, prices, ticker, limitPrice]);

  const fetchAlerts = useCallback(() => {
    api.get("/alerts")
      .then((res) => setAlerts(res.data.filter((a) => a.ticker === ticker.toUpperCase() && !a.triggered)))
      .catch(() => {});
  }, [ticker]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleSetAlert = async (e) => {
    e.preventDefault();
    const val = Number(alertPrice);
    if (!val || val <= 0) {
      showToast("Enter a valid price", "error");
      return;
    }
    setAlertLoading(true);
    try {
      await api.post("/alerts", {
        ticker: ticker.toUpperCase(),
        targetPrice: val,
        direction: alertDir,
      });
      showToast("Alert set successfully!", "success");
      setAlertPrice("");
      fetchAlerts();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to set alert", "error");
    } finally {
      setAlertLoading(false);
    }
  };

  const deleteAlert = async (id) => {
    try {
      await api.delete(`/alerts/${id}`);
      showToast("Alert deleted", "info");
      fetchAlerts();
    } catch {
      showToast("Failed to delete alert", "error");
    }
  };

  const fetchDetails = useCallback((r) => {
    setChartLoading(true);
    api.get(`/stocks/${ticker}?range=${r}`)
      .then((res) => { setData(res.data); setChartLoading(false); })
      .catch((err) => { showToast(err.response?.data?.message || "Failed to load stock", "error"); setChartLoading(false); });
  }, [showToast, ticker]);

  const fetchAiAnalysis = useCallback(async (stockData) => {
    if (!stockData) return;
    setAiLoading(true);
    setAiAnalysis(null);
    try {
      const { data: res } = await api.post("/ai/stock-analysis", { stockData });
      setAiAnalysis(res.analysis);
    } catch (err) {
      setAiAnalysis(err.response?.data?.message || "AI unavailable.");
    } finally {
      setAiLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDetails(range);
  }, [fetchDetails, range]);

  useEffect(() => {
    api.get("/watchlist")
      .then((res) => setIsWatched(res.data.some((e) => e.stock_ticker === ticker.toUpperCase())))
      .catch(() => {});
  }, [ticker]);

  useEffect(() => {
    if (!data) return;
    const { stock, yearly, quarterly, analysis } = data;
    fetchAiAnalysis({
      stock: {
        ticker: stock.ticker,
        name: stock.name,
        price: stock.price,
        high_52: stock.high_52,
        low_52: stock.low_52,
      },
      yearly,
      quarterly,
      analysis,
    });
  }, [data, fetchAiAnalysis]);

  const handleRangeChange = (r) => { setRange(r); };

  const toggleWatchlist = async () => {
    try {
      if (isWatched) {
        await api.delete(`/watchlist/${ticker}`);
        setIsWatched(false);
        showToast(`${ticker.toUpperCase()} removed from watchlist`, "info");
      } else {
        await api.post(`/watchlist/${ticker}`);
        setIsWatched(true);
        showToast(`${ticker.toUpperCase()} added to watchlist`, "success");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Watchlist update failed", "error");
    }
  };

  const handleTrade = async (type) => {
    const quantity = Number(qty);
    if (!quantity || quantity <= 0) { setTradeFeedback({ msg: "Enter a valid quantity", type: "error" }); return; }

    if (productType === "DELIVERY") {
      if (orderType === "LIMIT") {
        const lp = Number(limitPrice);
        if (!lp || lp <= 0) {
          setTradeFeedback({ msg: "Enter a valid limit price", type: "error" });
          return;
        }
        try {
          const { data: res } = await api.post("/orders/limit", {
            ticker: ticker.toUpperCase(),
            quantity,
            limitPrice: lp,
            type: type.toUpperCase(),
          });
          updateBalance(res.balance);
          setTradeFeedback({ msg: `✓ Limit ${type.toUpperCase()} placed — Balance: ₹${res.balance.toFixed(2)}`, type: "success" });
          setQty("");
          showToast(`Limit order placed: ${quantity} shares at ₹${lp.toFixed(2)}`, "success");
          setTimeout(() => setTradeFeedback(null), 3000);
          window.dispatchEvent(new Event("portfolioUpdate"));
        } catch (err) {
          const msg = err.response?.data?.message || "Order placement failed";
          setTradeFeedback({ msg, type: "error" });
          showToast(msg, "error");
        }
        return;
      }

      try {
        const { data: res } = await api.post(`/transactions/${type}`, { ticker: ticker.toUpperCase(), quantity });
        updateBalance(res.balance);
        setTradeFeedback({ msg: `${type === "buy" ? "✓ Bought" : "✓ Sold"} ${quantity} ${ticker.toUpperCase()} — Balance: ₹${res.balance.toFixed(2)}`, type: "success" });
        setQty("");
        showToast(`${type === "buy" ? "Bought" : "Sold"} ${quantity} ${ticker.toUpperCase()}`, "success");
        setTimeout(() => setTradeFeedback(null), 3000);
      } catch (err) {
        const msg = err.response?.data?.message || "Transaction failed";
        setTradeFeedback({ msg, type: "error" });
        showToast(msg, "error");
      }
    } else {
      // INTRADAY
      const isBuy = type === "buy";
      try {
        const { data: res } = await api.post("/intraday/trade", {
          ticker: ticker.toUpperCase(),
          quantity,
          type: intradayMode,
          action: isBuy ? "BUY" : "SELL",
        });
        updateBalance(res.balance);
        let successMsg = "";
        if (intradayMode === "LONG") {
          successMsg = isBuy ? `✓ Entered Long position` : `✓ Squared off Long position`;
        } else {
          successMsg = !isBuy ? `✓ Short sold shares` : `✓ Covered Short position`;
        }
        setTradeFeedback({ msg: `${successMsg} — Balance: ₹${res.balance.toFixed(2)}`, type: "success" });
        setQty("");
        showToast(successMsg, "success");
        setTimeout(() => setTradeFeedback(null), 3000);
      } catch (err) {
        const msg = err.response?.data?.message || "Intraday trade failed";
        setTradeFeedback({ msg, type: "error" });
        showToast(msg, "error");
      }
    }
  };

  if (!data) return (
    <div className="stock-page" style={{ gap: "1.5rem" }}>
      <div className="stock-left">
        <SkeletonStatGrid count={4} />
        <SkeletonChart height={300} />
      </div>
    </div>
  );

  const { stock, yearly, quarterly, analysis } = data;

  const live = prices[stock.ticker];
  const displayPrice = live?.price ?? stock.price;
  const changePercent = live?.changePercent ?? 0;

  const chartData = data.priceHistory.map((p) => ({
    date: new Date(p.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    close: p.close,
  }));

  const isUp = chartData.length > 1 ? chartData[chartData.length-1].close >= chartData[0].close : true;
  const chartColor = isUp ? "var(--accent-green)" : "var(--accent-red)";
  const activePrice = orderType === "MARKET" ? displayPrice : Number(limitPrice || 0);
  const rawTotal = qty > 0 ? activePrice * Number(qty) : 0;
  const estimatedTotal = rawTotal > 0 ? rawTotal.toFixed(2) : null;
  const requiredMargin = productType === "INTRADAY" ? (rawTotal / 5).toFixed(2) : estimatedTotal;

  return (
    <div className="stock-page">
      {/* Upgraded Stock Header Section */}
      <div className="stock-header">
        <div className="stock-header-left">
          <div className="stock-avatar large">{stock.ticker.slice(0, 2)}</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <h1 className="stock-header-name" style={{ margin: 0 }}>{stock.name}</h1>
              <button className={`btn-watch-lg ${isWatched ? "watched" : ""}`} onClick={toggleWatchlist} style={{ margin: 0, padding: "0.3rem 0.75rem", fontSize: "0.75rem" }}>
                {isWatched ? "♥ Watchlisted" : "♡ Watchlist"}
              </button>
            </div>
            <div className="stock-header-meta" style={{ marginTop: "0.25rem" }}>
              <span className="stock-header-ticker">{stock.ticker.replace(".NS", "")}</span>
              <span className="stock-header-exchange">NSE</span>
              {live && <span className="live-dot" />}
              <span style={{ color: "#00C853", fontSize: "0.75rem", fontWeight: 600 }}>Live</span>
            </div>
          </div>
        </div>

        <div className="stock-header-right">
          <div className="stock-header-price">
            ₹{displayPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <div className={`stock-header-change ${changePercent >= 0 ? "positive" : "negative"}`}>
            {changePercent >= 0 ? "▲" : "▼"} {Math.abs(changePercent).toFixed(2)}% today
          </div>
        </div>
      </div>

      <div className="stock-grid">
        {/* ── LEFT COLUMN ── */}
        <div className="stock-left">
          {/* 52W Range Stats */}
          <div className="stock-52w" style={{ display: "flex", gap: "1.5rem", marginBottom: "1rem" }}>
            <span>52W H: <strong style={{ color: "var(--text-primary)" }}>₹{stock.high_52.toFixed(2)}</strong></span>
            <span>52W L: <strong style={{ color: "var(--text-primary)" }}>₹{stock.low_52.toFixed(2)}</strong></span>
          </div>

        {/* Stats */}
        {analysis && (
          <div className="stat-grid" style={{ marginBottom: "1rem" }}>
            {[["P/E Ratio", analysis.pe_ratio?.toFixed(2) ?? "N/A"],
              ["Dividend Yield", analysis.dividend_yield ?? "N/A"],
              ["Market Cap", analysis.market_cap ? `₹${(analysis.market_cap/1e7).toFixed(1)} Cr` : "N/A"],
              ["Volume", analysis.volume?.toLocaleString() ?? "N/A"],
            ].map(([label, value]) => (
              <div className="stat-row" key={label}>
                <div className="stat-label">{label}</div>
                <div className="stat-value">{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Chart */}
        <div className="chart-wrap">
          <div className="chart-header">
            <div>
              <span className="chart-title">Price History</span>
              {data.syntheticHistory && (
                <span className="data-source-badge">Simulated history</span>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <div className="chart-type-tabs" style={{ display: "flex", gap: "0.25rem", marginRight: "1rem" }}>
                <button className={`tf-btn ${chartType === "candlestick" ? "active" : ""}`} onClick={() => setChartType("candlestick")}>
                  Candle
                </button>
                <button className={`tf-btn ${chartType === "line" ? "active" : ""}`} onClick={() => setChartType("line")}>
                  Line
                </button>
              </div>
              <div className="timeframe-tabs">
                {RANGES.map((r) => (
                  <button key={r} className={`tf-btn ${range === r ? "active" : ""}`} onClick={() => handleRangeChange(r)}>
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {chartLoading ? (
            <div className="spinner-wrap" style={{ padding: "3rem" }}><div className="spinner" /></div>
          ) : chartType === "candlestick" && data.ohlcHistory && data.ohlcHistory.length > 0 ? (
            <CandlestickChart data={data.ohlcHistory} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData} margin={{ right: 8, left: 0, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartColor} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-dim)" }} axisLine={false} tickLine={false}
                  interval={Math.max(0, Math.floor(chartData.length / 7) - 1)} />
                <YAxis domain={["auto","auto"]} tick={{ fontSize: 10, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} width={74} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, fontSize: ".8rem", color: "var(--text-primary)" }}
                  labelStyle={{ color: "var(--text-secondary)", marginBottom: 4 }}
                  formatter={(v) => [`₹${v.toFixed(2)}`, "Price"]}
                />
                <Area type="monotone" dataKey="close" stroke={chartColor} fill="url(#chartGrad)" strokeWidth={2.5} isAnimationActive={true} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

          {/* Financials */}
          {yearly.length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <p className="section-label">Yearly Financials</p>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Period</th><th>EPS Growth</th><th>Revenue Growth</th><th>Profit (₹)</th><th>Earnings (₹)</th></tr></thead>
                  <tbody>
                    {yearly.map((f) => <tr key={f._id}><td>{f.period}</td><td>{f.eps_growth}%</td><td>{f.revenue_growth}%</td><td>₹{(f.profit/1e7).toFixed(1)} Cr</td><td>₹{(f.earnings/1e7).toFixed(1)} Cr</td></tr>)}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── AI Analysis card (left column, below financials) ── */}
          <div className="ai-insight-card" style={{ marginTop: "1.5rem" }}>
            <div className="ai-insight-header">
              <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
                <Sparkles size={16} style={{ color: "var(--accent-purple)" }} />
                <span className="section-label" style={{ margin: 0 }}>AI Stock Analysis</span>
              </div>
              <button
                className="btn-refresh"
                style={{ padding: ".25rem .65rem", fontSize: ".78rem" }}
                onClick={() => fetchAiAnalysis({ stock: { ticker: stock.ticker, name: stock.name, price: stock.price }, yearly, quarterly, analysis })}
                disabled={aiLoading}
              >
                <RefreshCw size={13} className={aiLoading ? "spin-icon" : ""} />
                Refresh
              </button>
            </div>
            <div className="ai-insight-body">
              {aiLoading ? (
                <div style={{ display: "flex", alignItems: "center", gap: ".6rem", color: "var(--text-secondary)", fontSize: ".85rem" }}>
                  <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Analyzing {stock.ticker}…
                </div>
              ) : aiAnalysis ? (
                <p style={{ fontSize: ".875rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>{aiAnalysis}</p>
              ) : null}
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN — Sticky Trade Panel ── */}
        <div className="stock-right">
          <div className="trade-panel">
            <p className="trade-panel-title">Trade {stock.ticker}</p>
            <div className={`trade-panel-price ${isUp ? "positive" : "negative"}`} style={{ marginBottom: "1rem" }}>
              ₹{displayPrice.toFixed(2)}
            </div>

            {/* Product Toggle */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.72rem", color: "var(--text-dim)", display: "block", marginBottom: "0.3rem" }}>Product</label>
              <div className="chart-type-tabs" style={{ display: "flex", gap: "0.25rem" }}>
                <button className={`tf-btn ${productType === "DELIVERY" ? "active" : ""}`} onClick={() => setProductType("DELIVERY")} style={{ flex: 1, textAlign: "center", fontSize: "0.75rem" }}>
                  Delivery
                </button>
                <button className={`tf-btn ${productType === "INTRADAY" ? "active" : ""}`} onClick={() => setProductType("INTRADAY")} style={{ flex: 1, textAlign: "center", fontSize: "0.75rem" }}>
                  Intraday (5x)
                </button>
              </div>
            </div>

            {/* Intraday Mode */}
            {productType === "INTRADAY" && (
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ fontSize: "0.72rem", color: "var(--text-dim)", display: "block", marginBottom: "0.3rem" }}>Mode</label>
                <div className="chart-type-tabs" style={{ display: "flex", gap: "0.25rem" }}>
                  <button className={`tf-btn ${intradayMode === "LONG" ? "active" : ""}`} onClick={() => setIntradayMode("LONG")} style={{ flex: 1, textAlign: "center", fontSize: "0.75rem", borderColor: intradayMode === "LONG" ? "var(--accent-green)" : "" }}>
                    LONG
                  </button>
                  <button className={`tf-btn ${intradayMode === "SHORT" ? "active" : ""}`} onClick={() => setIntradayMode("SHORT")} style={{ flex: 1, textAlign: "center", fontSize: "0.75rem", borderColor: intradayMode === "SHORT" ? "var(--accent-red)" : "" }}>
                    SHORT
                  </button>
                </div>
              </div>
            )}

            {/* Order Type Toggle - Delivery only */}
            {productType === "DELIVERY" && (
              <div className="chart-type-tabs" style={{ display: "flex", gap: "0.25rem", marginBottom: "1rem" }}>
                <button className={`tf-btn ${orderType === "MARKET" ? "active" : ""}`} onClick={() => setOrderType("MARKET")} style={{ flex: 1, textAlign: "center" }}>
                  Market
                </button>
                <button className={`tf-btn ${orderType === "LIMIT" ? "active" : ""}`} onClick={() => setOrderType("LIMIT")} style={{ flex: 1, textAlign: "center" }}>
                  Limit
                </button>
              </div>
            )}

            {productType === "DELIVERY" && orderType === "LIMIT" && (
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "block", marginBottom: "0.35rem" }}>Limit Price (₹)</label>
                <input
                  className="trade-qty-input"
                  type="number"
                  step="0.01"
                  placeholder="Limit Price"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  style={{ width: "100%", margin: 0 }}
                />
              </div>
            )}

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "block", marginBottom: "0.35rem" }}>Quantity</label>
              <input
                className="trade-qty-input"
                type="number" min="1"
                placeholder="Quantity"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                style={{ width: "100%", margin: 0 }}
              />
            </div>

            <div className="trade-total" style={{ display: "flex", flexDirection: "column", gap: "0.25rem", marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="trade-total-label">Estimated Total:</span>
                <span className="trade-total-val">{estimatedTotal ? `₹${estimatedTotal}` : "—"}</span>
              </div>
              {productType === "INTRADAY" && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="trade-total-label" style={{ color: "var(--accent-purple)" }}>Margin Required (5x):</span>
                  <span className="trade-total-val" style={{ color: "var(--accent-purple)" }}>₹{requiredMargin}</span>
                </div>
              )}
            </div>

            {productType === "DELIVERY" ? (
              <div className="trade-btns">
                <button className="trade-btn-buy" onClick={() => handleTrade("buy")}>BUY</button>
                <button className="trade-btn-sell" onClick={() => handleTrade("sell")}>SELL</button>
              </div>
            ) : intradayMode === "LONG" ? (
              <div className="trade-btns" style={{ display: "flex", gap: "0.5rem" }}>
                <button className="trade-btn-buy" style={{ flex: 2 }} onClick={() => handleTrade("buy")}>Buy (Long)</button>
                <button className="trade-btn-sell" style={{ flex: 1, backgroundColor: "var(--border-bright)" }} onClick={() => handleTrade("sell")}>Sq. Off</button>
              </div>
            ) : (
              <div className="trade-btns" style={{ display: "flex", gap: "0.5rem" }}>
                <button className="trade-btn-sell" style={{ flex: 2 }} onClick={() => handleTrade("sell")}>Sell (Short)</button>
                <button className="trade-btn-buy" style={{ flex: 1, backgroundColor: "var(--border-bright)" }} onClick={() => handleTrade("buy")}>Cover</button>
              </div>
            )}

            {tradeFeedback && (
              <p className={`trade-feedback ${tradeFeedback.type}`}>{tradeFeedback.msg}</p>
            )}

            {/* Key stats sidebar */}
            <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: ".5rem" }}>
              {[["Current Price", `₹${displayPrice.toFixed(2)}`],
                ["52W High", `₹${stock.high_52.toFixed(2)}`],
                ["52W Low", `₹${stock.low_52.toFixed(2)}`],
                ...(analysis ? [
                  ["P/E Ratio", analysis.pe_ratio?.toFixed(2) ?? "N/A"],
                  ["Div. Yield", analysis.dividend_yield ?? "N/A"],
                ] : [])
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: ".82rem" }}>
                  <span style={{ color: "var(--text-dim)" }}>{label}</span>
                  <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Alerts Widget */}
          <div className="trade-panel" style={{ marginTop: "1.25rem" }}>
            <p className="trade-panel-title" style={{ fontSize: "0.95rem", marginBottom: "0.75rem" }}>🔔 Price Alerts</p>
            <form onSubmit={handleSetAlert} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select
                  value={alertDir}
                  onChange={(e) => setAlertDir(e.target.value)}
                  style={{
                    background: "rgba(0, 0, 0, 0.4)",
                    border: "1px solid var(--border-bright)",
                    borderRadius: "6px",
                    color: "var(--text-primary)",
                    padding: "0.35rem",
                    fontSize: "0.78rem",
                    outline: "none",
                    cursor: "pointer",
                  }}
                >
                  <option value="above">Above (≥)</option>
                  <option value="below">Below (≤)</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Target Price"
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(e.target.value)}
                  style={{
                    background: "rgba(0, 0, 0, 0.4)",
                    border: "1px solid var(--border-bright)",
                    borderRadius: "6px",
                    color: "var(--text-primary)",
                    padding: "0.35rem 0.6rem",
                    fontSize: "0.78rem",
                    outline: "none",
                    flex: 1
                  }}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ fontSize: "0.8rem", padding: "0.4rem" }} disabled={alertLoading}>
                Set Alert
              </button>
            </form>

            {alerts.length > 0 && (
              <div style={{ marginTop: "1rem", borderTop: "1px solid var(--border-color)", paddingTop: "0.75rem" }}>
                <p style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: "0.5rem", fontWeight: "700" }}>Active Alerts</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {alerts.map((a) => (
                    <div key={a._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem" }}>
                      <span>{a.direction === "above" ? "📈 Above" : "📉 Below"} ₹{a.target_price.toFixed(2)}</span>
                      <button
                        onClick={() => deleteAlert(a._id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--accent-red)",
                          cursor: "pointer",
                          padding: 0,
                          fontSize: "0.75rem",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetails;
