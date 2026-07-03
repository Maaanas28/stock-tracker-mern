import { useCallback, useEffect, useState } from "react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";

const Watchlist = () => {
  const [items, setItems] = useState(null);
  const { showToast } = useToast();

  const fetchWatchlist = useCallback(async () => {
    try {
      const { data } = await api.get("/watchlist");
      setItems(data);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load watchlist", "error");
      setItems([]);
    }
  }, [showToast]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const handleRemove = async (ticker) => {
    try {
      await api.delete(`/watchlist/${ticker}`);
      showToast(`${ticker} removed from watchlist`, "info");
      setItems((prev) => prev.filter((i) => i.stock_ticker !== ticker));
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to remove", "error");
    }
  };

  return (
    <div className="page">
      <h2>♡ Watchlist</h2>

      {items === null ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p className="muted">Your watchlist is empty.</p>
          <p className="muted">Add stocks from the <a href="/buy-stocks">Buy / Sell</a> page or stock details.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Name</th>
                <th>Price</th>
                <th>52W High</th>
                <th>52W Low</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const s = item.stock;
                return (
                  <tr key={item.stock_ticker}>
                    <td><strong>{item.stock_ticker}</strong></td>
                    <td>{s?.name ?? "—"}</td>
                    <td>{s ? `$${s.price.toFixed(2)}` : "—"}</td>
                    <td>{s ? `$${s.high_52.toFixed(2)}` : "—"}</td>
                    <td>{s ? `$${s.low_52.toFixed(2)}` : "—"}</td>
                    <td>
                      <button
                        className="btn-danger-sm"
                        onClick={() => handleRemove(item.stock_ticker)}
                      >
                        Remove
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
  );
};

export default Watchlist;
