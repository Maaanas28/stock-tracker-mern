import { useEffect, useState, useCallback } from "react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useSocket } from "../context/useSocket";
import { useAuth } from "../context/useAuth";

const Orders = () => {
  const [pending, setPending] = useState(null);
  const [history, setHistory] = useState(null);
  const { showToast } = useToast();
  const { prices } = useSocket();
  const { updateBalance } = useAuth();

  const fetchPending = useCallback(() => {
    api.get("/orders/pending")
      .then((res) => setPending(res.data))
      .catch((err) => {
        showToast(err.response?.data?.message || "Failed to load pending orders", "error");
        setPending([]);
      });
  }, [showToast]);

  const fetchHistory = useCallback(() => {
    api.get("/orders/history")
      .then((res) => setHistory(res.data))
      .catch((err) => {
        showToast(err.response?.data?.message || "Failed to load order history", "error");
        setHistory([]);
      });
  }, [showToast]);

  const cancelOrder = async (id) => {
    try {
      await api.delete(`/orders/${id}`);
      showToast("Order cancelled successfully", "info");
      // Refetch balance and orders
      api.get("/portfolio").then((r) => updateBalance(r.data.balance)).catch(() => {});
      fetchPending();
      fetchHistory();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel order", "error");
    }
  };

  useEffect(() => {
    fetchPending();
    fetchHistory();
  }, [fetchPending, fetchHistory]);

  useEffect(() => {
    const handleUpdate = () => {
      fetchPending();
      fetchHistory();
    };
    window.addEventListener("portfolioUpdate", handleUpdate);
    return () => window.removeEventListener("portfolioUpdate", handleUpdate);
  }, [fetchPending, fetchHistory]);

  const formatDate = (ts) =>
    new Date(ts).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="page">
      <h1 className="page-title">Limit Orders</h1>

      {/* Pending Orders */}
      <div>
        <p className="section-label">Pending Limit Orders</p>
        {pending === null ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : pending.length === 0 ? (
          <p className="muted" style={{ marginBottom: "2rem" }}>No active pending orders.</p>
        ) : (
          <div className="table-wrap" style={{ marginBottom: "2.5rem" }}>
            <table>
              <thead>
                <tr>
                  <th>Date Placed</th>
                  <th>Ticker</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Limit Price</th>
                  <th>Live Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((o) => {
                  const live = prices[o.stock_ticker]?.price;
                  return (
                    <tr key={o._id}>
                      <td className="muted">{formatDate(o.created_at)}</td>
                      <td><strong>{o.stock_ticker}</strong></td>
                      <td>
                        <span className={`badge badge-${o.type === "BUY" ? "buy" : "sell"}`}>
                          {o.type}
                        </span>
                      </td>
                      <td>{o.quantity}</td>
                      <td>₹{o.limit_price.toFixed(2)}</td>
                      <td>{live ? `₹${live.toFixed(2)}` : "—"}</td>
                      <td>
                        <button className="btn-secondary" style={{ padding: ".2rem .5rem", fontSize: ".72rem" }} onClick={() => cancelOrder(o._id)}>
                          Cancel
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order History */}
      <div>
        <p className="section-label">Order History</p>
        {history === null ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : history.length === 0 ? (
          <p className="muted">No order history available.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date Placed</th>
                  <th>Ticker</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Limit Price</th>
                  <th>Status</th>
                  <th>Date Filled/Cancelled</th>
                </tr>
              </thead>
              <tbody>
                {history.map((o) => (
                  <tr key={o._id}>
                    <td className="muted">{formatDate(o.created_at)}</td>
                    <td><strong>{o.stock_ticker}</strong></td>
                    <td>
                      <span className={`badge badge-${o.type === "BUY" ? "buy" : "sell"}`}>
                        {o.type}
                      </span>
                    </td>
                    <td>{o.quantity}</td>
                    <td>₹{o.limit_price.toFixed(2)}</td>
                    <td>
                      <span className={`badge badge-${o.status.toLowerCase()}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="muted">{o.filled_at || o.status === "CANCELLED" ? formatDate(o.filled_at || o.created_at) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
