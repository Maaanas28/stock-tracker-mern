import { useEffect, useState } from "react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    api
      .get("/transactions/history")
      .then((res) => setTransactions(res.data))
      .catch((err) => {
        showToast(err.response?.data?.message || "Failed to load transactions", "error");
        setTransactions([]);
      });
  }, [showToast]);

  const formatDate = (ts) =>
    new Date(ts).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="page">
      <h2>Transaction History</h2>

      {transactions === null ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : transactions.length === 0 ? (
        <p className="muted">No transactions yet. Start trading!</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Ticker</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="muted">{formatDate(t.timestamp)}</td>
                  <td><strong>{t.stock_ticker}</strong></td>
                  <td>
                    <span className={`badge badge-${t.type === "BUY" ? "buy" : "sell"}`}>
                      {t.type}
                    </span>
                  </td>
                  <td>{t.quantity}</td>
                  <td>₹{t.price.toFixed(2)}</td>
                  <td className={t.type === "BUY" ? "negative" : "positive"}>
                    {t.type === "BUY" ? "-" : "+"}₹{(t.price * t.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
