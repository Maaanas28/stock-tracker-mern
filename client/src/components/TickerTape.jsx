import { useEffect, useState } from "react";
import api from "../api/axiosClient";

export default function TickerTape() {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    api.get("/stocks")
      .then(res => {
        // Limit to reasonable amount or use all
        setStocks(res.data || []);
      })
      .catch(err => console.error("Error fetching ticker stocks:", err));
  }, []);

  if (stocks.length === 0) return null;

  // Duplicate to make a seamless loop
  const list = [...stocks, ...stocks, ...stocks];

  return (
    <div className="ticker-tape">
      <div className="ticker-scroll">
        {list.map((s, idx) => {
          const change = s.change_percent ?? 0;
          const isPositive = change >= 0;
          return (
            <div className="ticker-item" key={`${s.ticker}-${idx}`}>
              <span className="ticker-symbol">{s.ticker}</span>
              <span className="ticker-price">₹{s.price?.toFixed(2)}</span>
              <span className={`ticker-change ${isPositive ? "up" : "down"}`}>
                {isPositive ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
