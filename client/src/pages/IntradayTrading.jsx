import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Play, ShieldAlert, Award } from "lucide-react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";

const IntradayTrading = () => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { prices } = useSocket();
  const { showToast } = useToast();
  const { updateBalance } = useAuth();

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/intraday/positions");
      setPositions(data);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load positions", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

  // Handle individual square-off
  const handleSquareOff = async (pos) => {
    const action = pos.type === "LONG" ? "SELL" : "BUY";
    try {
      const { data } = await api.post("/intraday/trade", {
        ticker: pos.stock_ticker,
        quantity: pos.quantity,
        type: pos.type,
        action,
      });
      updateBalance(data.balance);
      showToast(`✓ Squared off ${pos.quantity} ${pos.stock_ticker} successfully!`, "success");
      fetchPositions();
    } catch (err) {
      showToast(err.response?.data?.message || "Square-off failed", "error");
    }
  };

  // Handle global auto square-off simulation
  const handleGlobalSquareOff = async () => {
    try {
      const { data } = await api.post("/intraday/square-off-all");
      updateBalance(data.balance);
      showToast("🔔 3:15 PM Close Simulated: All intraday positions squared off!", "info");
      fetchPositions();
    } catch (err) {
      showToast(err.response?.data?.message || "Square-off failed", "error");
    }
  };

  // Enriched positions with real-time price feed
  const livePositions = positions.map((pos) => {
    const livePrice = prices[pos.stock_ticker]?.price ?? pos.avg_price;
    let pnl = 0;
    if (pos.type === "LONG") {
      pnl = (livePrice - pos.avg_price) * pos.quantity;
    } else {
      pnl = (pos.avg_price - livePrice) * pos.quantity;
    }
    pnl = Math.round(pnl * 100) / 100;
    return { ...pos, livePrice, pnl };
  });

  const totalMarginUsed = livePositions.reduce((sum, p) => sum + p.margin_used, 0);
  const totalPnL = Math.round(livePositions.reduce((sum, p) => sum + p.pnl, 0) * 100) / 100;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">⚡ Intraday Leverage Trading</h1>
          <p className="page-subtitle">Buy and Short stocks with 5x leverage. Auto-settles at market close.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="btn-refresh" onClick={fetchPositions} disabled={loading}>
            <RefreshCw size={14} className={loading ? "spin-icon" : ""} /> Refresh
          </button>
          {positions.length > 0 && (
            <button
              className="btn-sell"
              style={{ padding: "0.4rem 1rem", fontSize: "0.85rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem" }}
              onClick={handleGlobalSquareOff}
            >
              <Play size={14} /> Simulate 3:15 PM Square-off
            </button>
          )}
        </div>
      </div>

      {/* Intraday Summary Cards */}
      <div className="summary-cards" style={{ marginBottom: "1.5rem" }}>
        <div className="summary-card">
          <div className="summary-card-label">Active Positions</div>
          <div className="summary-card-value" style={{ color: "var(--accent-purple)" }}>
            {positions.length}
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Total Margin Blocked</div>
          <div className="summary-card-value">₹{totalMarginUsed.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
        </div>
        <div className={`summary-card ${totalPnL >= 0 ? "positive" : "negative"}`}>
          <div className="summary-card-label">Intraday P&amp;L</div>
          <div className="summary-card-value">
            {totalPnL >= 0 ? "+" : ""}₹{totalPnL.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Active Positions Table */}
      <div className="section-header">
        <h2 className="section-title">Active Intraday Positions (MIS)</h2>
      </div>

      {loading ? (
        <div className="spinner-wrap" style={{ padding: "3rem" }}><div className="spinner" /></div>
      ) : livePositions.length === 0 ? (
        <div className="empty-state" style={{ padding: "4rem 2rem" }}>
          <div className="empty-state-icon">⚡</div>
          <h3>No active intraday positions</h3>
          <p style={{ margin: "0.5rem 0 1.5rem" }} className="muted">
            Intraday positions are closed on the same day. Try short selling or buying with leverage!
          </p>
          <Link to="/buy-stocks" className="btn-primary" style={{ textDecoration: "none", display: "inline-block" }}>
            Explore Markets
          </Link>
        </div>
      ) : (
        <div className="table-wrap" style={{ marginBottom: "2rem" }}>
          <table>
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Product Type</th>
                <th>Position</th>
                <th>Quantity</th>
                <th>Avg. Price</th>
                <th>Live Price</th>
                <th>Blocked Margin</th>
                <th>Live P&amp;L</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {livePositions.map((pos) => (
                <tr key={pos._id}>
                  <td>
                    <Link to={`/stock/${pos.stock_ticker}`} style={{ textDecoration: "none", color: "var(--text-primary)", fontWeight: 600 }}>
                      {pos.stock_ticker}
                    </Link>
                  </td>
                  <td>
                    <span className="ticker-badge" style={{ backgroundColor: "rgba(124, 127, 255, 0.15)", color: "var(--accent-purple)" }}>
                      INTRADAY
                    </span>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: "0.2rem 0.6rem",
                        borderRadius: "12px",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        backgroundColor: pos.type === "LONG" ? "rgba(0, 230, 118, 0.12)" : "rgba(255, 83, 112, 0.12)",
                        color: pos.type === "LONG" ? "var(--accent-green)" : "var(--accent-red)",
                      }}
                    >
                      {pos.type}
                    </span>
                  </td>
                  <td>{pos.quantity}</td>
                  <td>₹{pos.avg_price.toFixed(2)}</td>
                  <td>₹{pos.livePrice.toFixed(2)}</td>
                  <td>₹{pos.margin_used.toFixed(2)}</td>
                  <td className={pos.pnl >= 0 ? "positive" : "negative"} style={{ fontWeight: 600 }}>
                    {pos.pnl >= 0 ? "+" : ""}₹{pos.pnl.toFixed(2)}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn-secondary"
                      style={{ padding: "0.3rem 0.8rem", fontSize: "0.75rem", borderRadius: "15px" }}
                      onClick={() => handleSquareOff(pos)}
                    >
                      Square Off
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Educational Box */}
      <div className="ai-insight-card" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="ai-insight-header" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--accent-purple)" }}>
            <Award size={18} />
            <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 600 }}>Guided Practice: How to Day Trade</h3>
          </div>
        </div>
        <div style={{ padding: "1.25rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div>
            <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.85rem", color: "var(--text-primary)" }}>🔥 1. Leverage &amp; Margin Explained</h4>
            <p className="muted" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>
              Intraday trading gives you **5x leverage** (buying power). If you want to buy ₹10,000 worth of stock, you only need to block ₹2,000 as margin. 
              While this increases potential profits, it also **amplifies potential losses by 5 times**. Always set strict stop-loss mental orders.
            </p>
          </div>
          <div>
            <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.85rem", color: "var(--text-primary)" }}>📉 2. Short Selling Mechanics</h4>
            <p className="muted" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>
              If you expect a stock's price to drop, you can **Short Sell (Sell First)**. You borrow shares, sell them at high current prices, and buy them back 
              later at lower prices to return them. Your profit is `(Sell Entry Price - Buy Cover Price) * Quantity`.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntradayTrading;
