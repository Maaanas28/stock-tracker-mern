import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Sparkles } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { SkeletonStatGrid, SkeletonChart, SkeletonTableRows } from "../components/Skeleton";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";

const COLORS = ["#7C7FFF","#00E676","#5C9EFF","#FF5370","#FFB300","#ec4899","#14b8a6","#f97316"];

const Dashboard = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [movers, setMovers]       = useState([]);
  const [insight, setInsight]     = useState(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [history, setHistory]     = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const { showToast } = useToast();
  const { prices }    = useSocket();
  const { user }      = useAuth();

  const fetchInsight = useCallback(async () => {
    setInsightLoading(true);
    setInsight(null);
    try {
      const { data } = await api.get("/ai/portfolio-insights");
      setInsight(data.insight);
    } catch (err) {
      setInsight(err.response?.data?.message || "AI unavailable. Check GROQ_API_KEY in server/.env.");
    } finally {
      setInsightLoading(false);
    }
  }, []);

  const fetchDashboard = useCallback(() => {
    api.get("/portfolio").then((r) => setPortfolio(r.data)).catch(() => showToast("Failed to load portfolio", "error"));
    api.get("/stocks/top-movers").then((r) => setMovers(r.data.slice(0, 6))).catch(() => {});
    api.get("/portfolio/history").then((r) => { setHistory(r.data); setHistoryLoading(false); }).catch(() => setHistoryLoading(false));
    fetchInsight();
  }, [fetchInsight, showToast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (!portfolio) return (
    <div className="page">
      <SkeletonStatGrid count={4} />
      <SkeletonChart height={240} />
      <SkeletonTableRows rows={5} cols={4} />
    </div>
  );

  const liveHoldings = portfolio.holdings.map((h) => {
    const livePrice   = prices[h.ticker]?.price ?? h.current_price;
    const current_value = Math.round(livePrice * h.quantity * 100) / 100;
    const invested      = Math.round(h.avg_price * h.quantity * 100) / 100;
    return { ...h, current_price: livePrice, current_value, pnl: current_value - invested };
  });
  const liveValue  = liveHoldings.reduce((s, h) => s + h.current_value, 0);
  const liveInvest = liveHoldings.reduce((s, h) => s + (h.avg_price * h.quantity), 0);
  const livePnl    = Math.round((liveValue - liveInvest) * 100) / 100;

  const chartData = history.map((h) => ({
    date: new Date(h.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    value: h.value
  }));

  return (
    <div className="page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="page-subtitle">Here's how your portfolio is performing today.</p>
        </div>
        <button className="btn-refresh" onClick={fetchDashboard}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-card-label">Cash Balance</div>
          <div className="summary-card-value">₹{portfolio.balance.toLocaleString("en-IN", {minimumFractionDigits: 2})}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Invested</div>
          <div className="summary-card-value">₹{liveInvest.toLocaleString("en-IN", {minimumFractionDigits: 2})}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Portfolio Value</div>
          <div className="summary-card-value">₹{liveValue.toLocaleString("en-IN", {minimumFractionDigits: 2})}</div>
        </div>
        <div className={`summary-card ${livePnl >= 0 ? "positive" : "negative"}`}>
          <div className="summary-card-label">Total P&amp;L</div>
          <div className="summary-card-value">{livePnl >= 0 ? "+" : ""}₹{livePnl.toLocaleString("en-IN", {minimumFractionDigits: 2})}</div>
        </div>
      </div>

      {/* Portfolio Performance History Area Chart */}
      <div className="chart-wrap" style={{ marginBottom: "1.75rem" }}>
        <div className="chart-header">
          <div>
            <span className="chart-title">Portfolio Performance History</span>
            <span className="data-source-badge">7D Trend</span>
          </div>
        </div>
        {historyLoading ? (
          <div className="spinner-wrap" style={{ padding: "3rem" }}><div className="spinner" /></div>
        ) : chartData.length < 2 ? (
          <p className="muted" style={{ padding: "3rem", textAlign: "center" }}>No history data available yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ right: 8, left: 0, top: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
              <YAxis domain={["auto", "auto"]} tick={{ fontSize: 10, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} width={74} tickFormatter={(v) => `₹${v}`} />
              <Tooltip
                contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, fontSize: ".8rem", color: "var(--text-primary)" }}
                labelStyle={{ color: "var(--text-secondary)", marginBottom: 4 }}
                formatter={(v) => [`₹${v.toFixed(2)}`, "Portfolio Value"]}
              />
              <Area type="monotone" dataKey="value" stroke="var(--accent-purple)" fill="url(#portfolioGrad)" strokeWidth={2.5} isAnimationActive={true} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top Movers */}
      <div className="section-header">
        <h2 className="section-title">Top Movers</h2>
        <Link to="/buy-stocks" className="section-link">View all →</Link>
      </div>
      {movers.length === 0 ? (
        <p className="muted">No data yet.</p>
      ) : (
        <div className="top-movers-strip">
          {movers.map((m, i) => {
            const livePrice = prices[m.ticker]?.price ?? m.price;
            const pct       = prices[m.ticker]?.changePercent ?? m.change_7d ?? 0;
            return (
              <Link to={`/stock/${m.ticker}`} key={m.ticker} style={{ textDecoration: "none" }}>
                <div className="mover-card" style={{ borderTop: `2px solid ${COLORS[i % COLORS.length]}` }}>
                  <div className="mover-ticker">{m.ticker}</div>
                  <div className="mover-name">{m.name}</div>
                  <div className="mover-price">₹{livePrice.toFixed(2)}</div>
                  <div className={`mover-change ${pct >= 0 ? "positive" : "negative"}`}>
                    {pct >= 0 ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Holdings preview */}
      <div className="section-header" style={{ marginTop: "2rem" }}>
        <h2 className="section-title">Your Holdings</h2>
        <Link to="/portfolio" className="section-link">View all →</Link>
      </div>
      {liveHoldings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📈</div>
          <p>No holdings yet. <Link to="/buy-stocks">Browse markets</Link>.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Ticker</th><th>Qty</th><th>Live Price</th><th>Value</th><th>P&amp;L</th></tr>
            </thead>
            <tbody>
              {liveHoldings.slice(0, 4).map((h) => (
                <tr key={h.ticker}>
                  <td><strong>{h.ticker}</strong></td>
                  <td>{h.quantity}</td>
                  <td className={prices[h.ticker] ? "positive" : ""}>₹{h.current_price.toFixed(2)}</td>
                  <td>₹{h.current_value.toFixed(2)}</td>
                  <td className={h.pnl >= 0 ? "positive" : "negative"}>{h.pnl >= 0 ? "+" : ""}₹{h.pnl.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* AI Portfolio Insights */}
      <div className="ai-insight-card">
        <div className="ai-insight-header">
          <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
            <Sparkles size={16} style={{ color: "var(--accent-purple)" }} />
            <span className="section-label" style={{ margin: 0 }}>AI Portfolio Insights</span>
          </div>
          <button
            className="btn-refresh"
            style={{ padding: ".25rem .65rem", fontSize: ".78rem" }}
            onClick={fetchInsight}
            disabled={insightLoading}
          >
            <RefreshCw size={13} className={insightLoading ? "spin-icon" : ""} />
            Refresh
          </button>
        </div>
        <div className="ai-insight-body">
          {insightLoading ? (
            <div style={{ display: "flex", alignItems: "center", gap: ".6rem", color: "var(--text-secondary)", fontSize: ".85rem" }}>
              <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
              Analyzing your portfolio…
            </div>
          ) : insight ? (
            <p style={{ fontSize: ".875rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>{insight}</p>
          ) : (
            <p className="muted">Click Refresh to generate AI insights.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
