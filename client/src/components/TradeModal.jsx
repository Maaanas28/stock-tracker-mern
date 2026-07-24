import { useState, useEffect } from "react";
import api from "../api/axiosClient";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";

const TradeModal = ({ stock, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState("");
  const [orderType, setOrderType] = useState("MARKET");
  const [productType, setProductType] = useState("DELIVERY"); // DELIVERY vs INTRADAY
  const [intradayMode, setIntradayMode] = useState("LONG"); // LONG vs SHORT (for intraday)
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
  const rawTotal = quantity > 0 ? activePrice * Number(quantity) : 0;
  const total = rawTotal > 0 ? rawTotal.toFixed(2) : "—";
  
  // Intraday blocks 20% capital (5x leverage)
  const requiredMargin = productType === "INTRADAY" ? (rawTotal / 5).toFixed(2) : total;

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleTrade = async (btnAction) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setFeedback({ msg: "Enter a valid quantity", type: "error" });
      return;
    }
    
    setLoading(true);
    setFeedback(null);
    try {
      if (productType === "DELIVERY") {
        if (orderType === "MARKET") {
          const { data } = await api.post(`/transactions/${btnAction}`, {
            ticker: stock.ticker,
            quantity: qty,
          });
          updateBalance(data.balance);
          setFeedback({
            msg: `✓ ${btnAction === "buy" ? "Bought" : "Sold"} ${qty} ${stock.ticker}. Balance: ₹${data.balance.toFixed(2)}`,
            type: "success",
          });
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
          await api.post("/orders/limit", {
            ticker: stock.ticker,
            quantity: qty,
            limitPrice: limitVal,
            type: btnAction.toUpperCase(),
          });
          api.get("/portfolio").then((r) => updateBalance(r.data.balance)).catch(() => {});
          setFeedback({
            msg: `✓ Limit ${btnAction === "buy" ? "BUY" : "SELL"} order placed successfully!`,
            type: "success",
          });
          setQuantity("");
          if (onSuccess) onSuccess();
          setTimeout(onClose, 1800);
        }
      } else {
        // INTRADAY Trading
        const isBuy = btnAction === "buy";
        const { data } = await api.post("/intraday/trade", {
          ticker: stock.ticker,
          quantity: qty,
          type: intradayMode,
          action: isBuy ? "BUY" : "SELL",
        });
        updateBalance(data.balance);
        
        let successMsg = "";
        if (intradayMode === "LONG") {
          successMsg = isBuy ? `✓ Entered Long position of ${qty} shares` : `✓ Squared off Long position of ${qty} shares`;
        } else {
          successMsg = !isBuy ? `✓ Short sold ${qty} shares` : `✓ Covered Short position of ${qty} shares`;
        }

        setFeedback({
          msg: `${successMsg}. Balance: ₹${data.balance.toFixed(2)}`,
          type: "success",
        });
        setQuantity("");
        if (onSuccess) onSuccess(data.balance);
        setTimeout(onClose, 2000);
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

        {/* Product Toggle (Delivery vs Intraday) */}
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontSize: "0.78rem", color: "var(--text-dim)", display: "block", marginBottom: "0.4rem" }}>Product</label>
          <div className="order-type-toggle" style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className={`tf-btn ${productType === "DELIVERY" ? "active" : ""}`}
              style={{ flex: 1 }}
              onClick={() => setProductType("DELIVERY")}
            >
              Delivery (Long Term)
            </button>
            <button
              className={`tf-btn ${productType === "INTRADAY" ? "active" : ""}`}
              style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}
              onClick={() => setProductType("INTRADAY")}
              title="Intraday (MIS): Trade with 5x leverage. Must square off before market close."
            >
              Intraday (5x Leverage)
            </button>
          </div>
        </div>

        {/* Intraday Mode Selection (LONG vs SHORT) */}
        {productType === "INTRADAY" && (
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ fontSize: "0.78rem", color: "var(--text-dim)", display: "block", marginBottom: "0.4rem" }}>Position Mode</label>
            <div className="order-type-toggle" style={{ display: "flex", gap: "0.5rem" }}>
              <button
                className={`tf-btn ${intradayMode === "LONG" ? "active" : ""}`}
                style={{ flex: 1, borderColor: intradayMode === "LONG" ? "var(--accent-green)" : "" }}
                onClick={() => setIntradayMode("LONG")}
              >
                LONG (Buy First)
              </button>
              <button
                className={`tf-btn ${intradayMode === "SHORT" ? "active" : ""}`}
                style={{ flex: 1, borderColor: intradayMode === "SHORT" ? "var(--accent-red)" : "" }}
                onClick={() => setIntradayMode("SHORT")}
              >
                SHORT (Sell First)
              </button>
            </div>
          </div>
        )}

        {/* Order Type Toggle (Market vs Limit) - Only for Delivery */}
        {productType === "DELIVERY" && (
          <div className="order-type-toggle" style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
            <button className={`tf-btn ${orderType === "MARKET" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setOrderType("MARKET")}>Market Order</button>
            <button className={`tf-btn ${orderType === "LIMIT" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setOrderType("LIMIT")}>Limit Order</button>
          </div>
        )}

        {productType === "DELIVERY" && orderType === "LIMIT" && (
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

        <div className="modal-total" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "1.25rem", color: "var(--text-secondary)" }}>
          <span>Total Asset Price: <strong>₹{total}</strong></span>
          <span>{productType === "INTRADAY" ? "Margin Blocked (5x):" : "Estimated Total:"} <strong style={{ color: productType === "INTRADAY" ? "var(--accent-purple)" : "var(--text-primary)" }}>₹{requiredMargin}</strong></span>
        </div>

        {/* Dynamically adjust buttons based on product choice */}
        {productType === "DELIVERY" ? (
          <div className="modal-actions">
            <button className="btn-buy" onClick={() => handleTrade("buy")} disabled={loading}>
              {loading ? "…" : "Buy"}
            </button>
            <button className="btn-sell" onClick={() => handleTrade("sell")} disabled={loading}>
              {loading ? "…" : "Sell"}
            </button>
          </div>
        ) : intradayMode === "LONG" ? (
          <div className="modal-actions">
            <button className="btn-buy" style={{ flex: 2 }} onClick={() => handleTrade("buy")} disabled={loading}>
              {loading ? "…" : "Buy (Enter Long)"}
            </button>
            <button className="btn-secondary" style={{ flex: 1, background: "rgba(255,255,255,0.05)" }} onClick={() => handleTrade("sell")} disabled={loading}>
              {loading ? "…" : "Square Off"}
            </button>
          </div>
        ) : (
          <div className="modal-actions">
            <button className="btn-sell" style={{ flex: 2 }} onClick={() => handleTrade("sell")} disabled={loading}>
              {loading ? "…" : "Sell (Short Sell)"}
            </button>
            <button className="btn-secondary" style={{ flex: 1, background: "rgba(255,255,255,0.05)" }} onClick={() => handleTrade("buy")} disabled={loading}>
              {loading ? "…" : "Cover Position"}
            </button>
          </div>
        )}

        {productType === "INTRADAY" && (
          <p style={{ fontSize: "0.72rem", color: "var(--text-dim)", textAlign: "center", margin: "0.75rem 0 0" }}>
            ℹ️ Intraday trades block 5x less cash but must be squared off on the same day.
          </p>
        )}

        {feedback && (
          <p className={`modal-feedback ${feedback.type === "success" ? "positive" : "negative"}`} style={{ marginTop: "1rem" }}>
            {feedback.msg}
          </p>
        )}
      </div>
    </div>
  );
};

export default TradeModal;
