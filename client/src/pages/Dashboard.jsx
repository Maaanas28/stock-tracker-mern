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
  const [coachReport, setCoachReport] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [history, setHistory]     = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const { showToast } = useToast();
  const { prices }    = useSocket();
  const { user }      = useAuth();

  const fetchCoachReport = useCallback(async () => {
    setCoachLoading(true);
    setCoachReport(null);
    try {
      const { data } = await api.get("/ai/financial-coach");
      setCoachReport(data);
    } catch (err) {
      setCoachReport({
        grade: "B",
        summary: "Your portfolio shows active paper trading. Spreading assets into Mutual Funds and ETFs will help manage risk.",
        strengths: ["Practicing trading with zero financial risk", "Monitoring top movers list"],
        improvements: ["No Mutual Fund SIP allocations", "High concentration in select equities"],
        recommendation: "Start reading the Mutual Funds guide in the Learning Hub, and try setting up a simulated SIP."
      });
    } finally {
      setCoachLoading(false);
    }
  }, []);

  const fetchDashboard = useCallback(() => {
    api.get("/portfolio").then((r) => setPortfolio(r.data)).catch(() => showToast("Failed to load portfolio", "error"));
    api.get("/stocks/top-movers").then((r) => setMovers(r.data.slice(0, 6))).catch(() => {});
    api.get("/portfolio/history").then((r) => { setHistory(r.data); setHistoryLoading(false); }).catch(() => setHistoryLoading(false));
    fetchCoachReport();
  }, [fetchCoachReport, showToast]);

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

      {/* AI Investing Coach Panel */}
      <div className="ai-insight-card" style={{ background: "rgba(255,255,255,0.015)", border: "1px solid rgba(124, 127, 255, 0.15)", marginTop: "2rem" }}>
        <div className="ai-insight-header" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "0.85rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
            <Sparkles size={16} style={{ color: "var(--accent-purple)" }} />
            <span className="section-label" style={{ margin: 0, fontSize: "0.95rem" }}>AI Investing Coach &amp; Strategy Report</span>
          </div>
          <button
            className="btn-refresh"
            style={{ padding: ".25rem .65rem", fontSize: ".78rem" }}
            onClick={fetchCoachReport}
            disabled={coachLoading}
          >
            <RefreshCw size={13} className={coachLoading ? "spin-icon" : ""} />
            Re-Evaluate
          </button>
        </div>

        <div className="ai-insight-body" style={{ marginTop: "1rem" }}>
          {coachLoading ? (
            <div style={{ display: "flex", alignItems: "center", gap: ".6rem", color: "var(--text-secondary)", fontSize: ".85rem", padding: "2.5rem 0" }}>
              <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
              Coaching assessment in progress…
            </div>
          ) : coachReport ? (
            <div>
              {/* Top Summary Block with Letter Grade */}
              <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap" }}>
                <div style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: "rgba(124, 127, 255, 0.12)",
                  border: "2.5px solid var(--accent-purple)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                  fontWeight: 900,
                  color: "var(--accent-purple)",
                  flexShrink: 0
                }}>
                  {coachReport.grade}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: "0 0 0.25rem", fontSize: "0.85rem", color: "var(--text-primary)" }}>Coach Assessment</h4>
                  <p style={{ margin: 0, fontSize: "0.8rem", lineHeight: 1.5, color: "var(--text-secondary)" }}>{coachReport.summary}</p>
                </div>
              </div>

              {/* Strengths & Improvements */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", borderTop: "1px dashed rgba(255,255,255,0.05)", paddingTop: "1rem", marginBottom: "1rem" }}>
                <div>
                  <h5 style={{ margin: "0 0 0.5rem", fontSize: "0.78rem", color: "var(--accent-green)" }}>✓ Strengths</h5>
                  <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    {coachReport.strengths?.map((s, idx) => <li key={idx}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h5 style={{ margin: "0 0 0.5rem", fontSize: "0.78rem", color: "var(--accent-red)" }}>⚠️ Areas to Improve</h5>
                  <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    {coachReport.improvements?.map((imp, idx) => <li key={idx}>{imp}</li>)}
                  </ul>
                </div>
              </div>

              {/* Action Plan Recommendation */}
              <div style={{ background: "rgba(124, 127, 255, 0.04)", border: "1px solid rgba(124, 127, 255, 0.08)", borderRadius: "8px", padding: "0.85rem", display: "flex", gap: "0.5rem", alignItems: "flex-start", marginTop: "1rem" }}>
                <span style={{ fontSize: "1.1rem" }}>💡</span>
                <div>
                  <h5 style={{ margin: "0 0 0.25rem", fontSize: "0.78rem", color: "var(--text-primary)", fontWeight: 700 }}>Investment Action Plan</h5>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>{coachReport.recommendation}</p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
              <p className="muted" style={{ fontSize: "0.8rem", marginBottom: "0.75rem" }}>No coaching assessment calculated yet.</p>
              <button className="btn-secondary" style={{ fontSize: "0.75rem" }} onClick={fetchCoachReport}>Evaluate My Strategy</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
