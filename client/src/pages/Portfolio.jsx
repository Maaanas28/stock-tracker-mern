import { useCallback, useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";
import { SkeletonStatGrid, SkeletonChart } from "../components/Skeleton";
import PortfolioShareCard from "../components/PortfolioShareCard";

const PIE_COLORS = ["#7C7FFF","#00E676","#5C9EFF","#FF5370","#FFB300","#ec4899","#14b8a6","#f97316"];

const Portfolio = () => {
  const [data, setData]       = useState(null);
  const [fundAmount, setFund] = useState("");
  const [showShareCard, setShowShareCard] = useState(false);
  const { showToast }         = useToast();
  const { prices }            = useSocket();
  const { updateBalance, user } = useAuth();

  const fetchAll = useCallback(async () => {
    try {
      const { data: port } = await api.get("/portfolio");
      setData(port);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load portfolio", "error");
    }
  }, [showToast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleAddFunds = async (e) => {
    e.preventDefault();
    try {
      const { data: res } = await api.post("/portfolio/add-funds", { amount: Number(fundAmount) });
      updateBalance(res.balance);
      setFund("");
      showToast(`Added ₹${Number(fundAmount).toFixed(2)} to your balance`, "success");
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add funds", "error");
    }
  };

  if (!data) return (
    <div className="page">
      <SkeletonStatGrid count={3} />
      <SkeletonChart height={260} />
    </div>
  );

  const liveHoldings = data.holdings.map((h) => {
    const livePrice   = prices[h.ticker]?.price ?? h.current_price;
    const current_value = Math.round(livePrice * h.quantity * 100) / 100;
    const invested      = Math.round(h.avg_price * h.quantity * 100) / 100;
    return { ...h, current_price: livePrice, current_value, invested, pnl: current_value - invested };
  });
  const liveValue  = liveHoldings.reduce((s, h) => s + h.current_value, 0);
  const liveInvest = liveHoldings.reduce((s, h) => s + h.invested, 0);
  const livePnl    = Math.round((liveValue - liveInvest) * 100) / 100;

  const pieData = liveHoldings
    .filter((h) => h.current_value > 0)
    .map((h) => ({ name: h.ticker, value: Math.round(h.current_value * 100) / 100 }));

  return (
    <div className="page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1 className="page-title" style={{ margin: 0 }}>Portfolio</h1>
        <button
          className="btn-secondary"
          style={{ fontSize: "0.82rem", padding: "0.4rem 1rem", display: "flex", alignItems: "center", gap: "0.35rem" }}
          onClick={() => setShowShareCard(true)}
        >
          📤 Share Portfolio
        </button>
      </div>

      {showShareCard && (
        <PortfolioShareCard
          user={user}
          holdings={liveHoldings}
          totalValue={Math.round((data.balance + liveValue) * 100) / 100}
          totalPnl={livePnl}
          onClose={() => setShowShareCard(false)}
        />
      )}

      {/* 2-Column Layout */}
      <div className="portfolio-grid">
        {/* Main Column: Holdings */}
        <div>
          <div className="section-header" style={{ marginBottom: "1.25rem" }}>
            <h2 className="section-title">Holdings</h2>
          </div>

          {liveHoldings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <p>No holdings yet. <a href="/buy-stocks">Browse markets</a>.</p>
            </div>
          ) : (
            <div className="holdings-list">
              {liveHoldings.map((h) => (
                <div key={h.ticker} className="holding-row">
                  <div className="holding-left">
                    <div className="stock-avatar">{h.ticker.slice(0, 2)}</div>
                    <div>
                      <div className="stock-ticker">{h.ticker.replace(".NS", "")}</div>
                      <div className="stock-name">{h.quantity} shares · avg ₹{h.avg_price.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="holding-values">
                    <div className="stock-price">₹{h.current_value.toLocaleString("en-IN", {minimumFractionDigits: 2})}</div>
                    <div className={`stock-change ${h.pnl >= 0 ? "positive" : "negative"}`}>
                      {h.pnl >= 0 ? "▲" : "▼"} ₹{Math.abs(h.pnl).toFixed(2)} ({((h.pnl / h.invested) * 100).toFixed(2)}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Column: Stats, Funds, Pie Chart */}
        <div className="portfolio-sidebar">
          {/* Allocation Pie Chart */}
          {pieData.length > 0 && (
            <div className="portfolio-card">
              <h3 className="section-title" style={{ marginBottom: "1rem", fontSize: "0.9rem" }}>Allocation</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={70} innerRadius={42}
                    paddingAngle={3} stroke="none">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`₹${v.toFixed(2)}`, "Value"]}
                    contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, fontSize: ".8rem" }} />
                  <Legend iconType="circle" iconSize={6}
                    formatter={(v) => <span style={{ color: "var(--text-secondary)", fontSize: ".72rem" }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Quick Stats & Funds Card */}
          <div className="portfolio-card">
            <h3 className="section-title" style={{ marginBottom: "1rem", fontSize: "0.9rem" }}>Account Balance</h3>
            
            <div className="quick-stats" style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-dim)", fontSize: "0.82rem" }}>Cash Balance</span>
                <span style={{ fontWeight: 600 }}>₹{data.balance.toLocaleString("en-IN", {minimumFractionDigits: 2})}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-dim)", fontSize: "0.82rem" }}>Invested</span>
                <span style={{ fontWeight: 600 }}>₹{liveInvest.toLocaleString("en-IN", {minimumFractionDigits: 2})}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-dim)", fontSize: "0.82rem" }}>Current Value</span>
                <span style={{ fontWeight: 600 }}>₹{liveValue.toLocaleString("en-IN", {minimumFractionDigits: 2})}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-dim)", fontSize: "0.82rem" }}>Total P&amp;L</span>
                <span style={{ fontWeight: 700 }} className={livePnl >= 0 ? "positive" : "negative"}>
                  {livePnl >= 0 ? "+" : ""}₹{livePnl.toLocaleString("en-IN", {minimumFractionDigits: 2})}
                </span>
              </div>
            </div>

            <form onSubmit={handleAddFunds} className="add-funds-form" style={{ marginTop: "1rem" }}>
              <input id="add-funds-amount" type="number" min="1"
                placeholder="Amount to add (₹)" value={fundAmount}
                onChange={(e) => setFund(e.target.value)} required
                style={{ width: "100%", marginBottom: "0.5rem" }} />
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Add Funds</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
