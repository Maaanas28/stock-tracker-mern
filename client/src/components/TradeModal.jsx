import { useState, useEffect } from "react";
import api from "../api/axiosClient";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";

const TradeModal = ({ stock, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState("");
  const [orderType, setOrderType] = useState("MARKET");
  const [limitPrice, setLimitPrice] = useState("");
  const [feedback, setFeedback] = useState(null); // { msg, type }
  const [loading, setLoading] = useState(false);
  const { prices } = useSocket();
  const { updateBalance } = useAuth();

  const livePrice = prices[stock.ticker]?.price ?? stock.price;

  useEffect(() => {
    if (livePrice && !limitPrice) {
      setLimitPrice(livePrice.toString());
    }
  }, [livePrice, limitPrice]);

  const activePrice = orderType === "MARKET" ? livePrice : Number(limitPrice || 0);
  const total = quantity > 0 ? (activePrice * Number(quantity)).toFixed(2) : "—";

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleTrade = async (type) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) { setFeedback({ msg: "Enter a valid quantity", type: "error" }); return; }
    
    setLoading(true);
    setFeedback(null);
    try {
      if (orderType === "MARKET") {
        const { data } = await api.post(`/transactions/${type}`, { ticker: stock.ticker, quantity: qty });
        updateBalance(data.balance);
        setFeedback({ msg: `${type === "buy" ? "✓ Bought" : "✓ Sold"} ${qty} ${stock.ticker}. Balance: ₹${data.balance.toFixed(2)}`, type: "success" });
        setQuantity("");
        if (onSuccess) onSuccess(data.balance);
        setTimeout(onClose, 1800);
      } else {
        // LIMIT Order
        const limitVal = Number(limitPrice);
        if (!limitVal || limitVal <= 0) {
          setFeedback({ msg: "Enter a valid limit price", type: "error" });
          setLoading(false);
          return;
        }
        const { data } = await api.post("/orders/limit", {
          ticker: stock.ticker,
          quantity: qty,
          limitPrice: limitVal,
          type: type.toUpperCase(),
        });
        if (type === "buy") {
          updateBalance(data.order.user_id.balance ?? (user => user.balance - limitVal * qty)); // backend returns order document
          // To be safe, trigger a sync by getting updated balance or calculating it
          // Wait, backend returns order: { user_id: '...', ... }. Let's refresh profile.
          api.get("/portfolio").then((r) => updateBalance(r.data.balance)).catch(() => {});
        }
        setFeedback({ msg: `✓ Limit ${type === "buy" ? "BUY" : "SELL"} order placed successfully!`, type: "success" });
        setQuantity("");
        if (onSuccess) onSuccess();
        setTimeout(onClose, 1800);
      }
    } catch (err) {
      setFeedback({ msg: err.response?.data?.message || "Transaction failed", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="modal-title">{stock.name}</span>
            <span className="ticker-badge" style={{ marginLeft: ".6rem" }}>{stock.ticker}</span>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className={`modal-price ${prices[stock.ticker]?.changePercent >= 0 ? "positive" : "negative"}`}>
          ₹{livePrice.toFixed(2)}
          {prices[stock.ticker] && (
            <span style={{ fontSize: ".85rem", marginLeft: ".5rem" }}>
              {prices[stock.ticker].changePercent >= 0 ? "▲" : "▼"} {Math.abs(prices[stock.ticker].changePercent).toFixed(2)}%
            </span>
          )}
        </div>

        <div className="order-type-toggle" style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
          <button className={`tf-btn ${orderType === "MARKET" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setOrderType("MARKET")}>Market</button>
          <button className={`tf-btn ${orderType === "LIMIT" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setOrderType("LIMIT")}>Limit</button>
        </div>

        {orderType === "LIMIT" && (
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ fontSize: "0.78rem", color: "var(--text-dim)", display: "block", marginBottom: "0.3rem" }}>Limit Price (₹)</label>
            <input
              className="modal-input"
              type="number"
              step="0.01"
              placeholder="Limit Price"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              style={{ margin: 0 }}
            />
          </div>
        )}

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontSize: "0.78rem", color: "var(--text-dim)", display: "block", marginBottom: "0.3rem" }}>Quantity</label>
          <input
            className="modal-input"
            type="number"
            min="1"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            autoFocus
            style={{ margin: 0 }}
          />
        </div>

        <p className="modal-total">
          Estimated Total: <strong>₹{total}</strong>
        </p>

        <div className="modal-actions">
          <button className="btn-buy" onClick={() => handleTrade("buy")} disabled={loading}>
            {loading ? "…" : "Buy"}
          </button>
          <button className="btn-sell" onClick={() => handleTrade("sell")} disabled={loading}>
            {loading ? "…" : "Sell"}
          </button>
        </div>

        {feedback && (
          <p className={`modal-feedback ${feedback.type === "success" ? "positive" : "negative"}`}>
            {feedback.msg}
          </p>
        )}
      </div>
    </div>
  );
};

export default TradeModal;
