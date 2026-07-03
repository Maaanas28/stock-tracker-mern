import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useSocket } from "../context/useSocket";
import TradeModal from "../components/TradeModal";
import { SkeletonTableRows } from "../components/Skeleton";

const Sparkline = ({ ticker }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get(`/stocks/${ticker}/sparkline`).then((r) => setData(r.data)).catch(() => {});
  }, [ticker]);

  if (data.length < 2) return <div style={{ width: 80, height: 34 }} />;
  const first = data[0].close;
  const last  = data[data.length - 1].close;
  const color = last >= first ? "var(--accent-green)" : "var(--accent-red)";

  return (
    <ResponsiveContainer width={80} height={34}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="close" stroke={color} dot={false} strokeWidth={1.5} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

const BuyStocks = () => {
  const navigate = useNavigate();
  const [stocks, setStocks]       = useState([]);
  const [watchlist, setWatchlist] = useState(new Set());
  const [search, setSearch]       = useState("");
  const [advFilter, setAdvFilter] = useState({ minEps: "", maxEps: "", minPe: "", maxPe: "" });
  const [filtered, setFiltered]   = useState(null);
  const [advOpen, setAdvOpen]     = useState(false);
  const [loading, setLoading]     = useState(true);
  const [flashMap, setFlashMap]   = useState({});
  const [tradeTarget, setTradeTarget] = useState(null);
  const [activeTab, setActiveTab] = useState("All");
  const { showToast } = useToast();
  const { prices }    = useSocket();

  const fetchStocks = useCallback(async () => {
    try {
      const { data } = await api.get("/stocks");
      setStocks(data);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load stocks", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchWatchlist = useCallback(async () => {
    try {
      const { data } = await api.get("/watchlist");
      setWatchlist(new Set(data.map((e) => e.stock_ticker)));
    } catch { /* non-critical */ }
  }, []);

  useEffect(() => { fetchStocks(); fetchWatchlist(); }, [fetchStocks, fetchWatchlist]);

  useEffect(() => {
    Object.entries(prices).forEach(([ticker, data]) => {
      const base = stocks.find((s) => s.ticker === ticker);
      if (!base) return;
      const dir = data.price >= base.price ? "up" : "down";
      setFlashMap((prev) => ({ ...prev, [ticker]: dir }));
      setTimeout(() => setFlashMap((prev) => { const n = { ...prev }; delete n[ticker]; return n; }), 900);
    });
  }, [prices, stocks]);

  const toggleWatchlist = async (ticker) => {
    const isWatched = watchlist.has(ticker);
    try {
      if (isWatched) {
        await api.delete(`/watchlist/${ticker}`);
        setWatchlist((prev) => { const n = new Set(prev); n.delete(ticker); return n; });
        showToast(`${ticker} removed from watchlist`, "info");
      } else {
        await api.post(`/watchlist/${ticker}`);
        setWatchlist((prev) => new Set([...prev, ticker]));
        showToast(`${ticker} added to watchlist`, "success");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Watchlist update failed", "error");
    }
  };

  const handleAdvFilter = async (e) => {
    e.preventDefault();
    const body = {};
    if (advFilter.minEps !== "") body.min_eps = Number(advFilter.minEps);
    if (advFilter.maxEps !== "") body.max_eps = Number(advFilter.maxEps);
    if (advFilter.minPe  !== "") body.min_pe  = Number(advFilter.minPe);
    if (advFilter.maxPe  !== "") body.max_pe  = Number(advFilter.maxPe);
    try {
      const { data } = await api.post("/stocks/filter", body);
      setFiltered(data);
    } catch (err) {
      showToast(err.response?.data?.message || "Filter failed", "error");
    }
  };

  const clearFilter = () => { setFiltered(null); setAdvFilter({ minEps: "", maxEps: "", minPe: "", maxPe: "" }); };

  const displayed = useMemo(() => {
    let list = [...stocks];

    if (filtered) {
      list = filtered;
    }

    if (activeTab === "Top Gainers") {
      list = list
        .map((s) => ({ ...s, livePrice: prices[s.ticker]?.price ?? s.price, changePercent: prices[s.ticker]?.changePercent ?? s.change_7d ?? 0 }))
        .sort((a, b) => b.changePercent - a.changePercent)
        .slice(0, 10);
    } else if (activeTab === "Top Losers") {
      list = list
        .map((s) => ({ ...s, livePrice: prices[s.ticker]?.price ?? s.price, changePercent: prices[s.ticker]?.changePercent ?? s.change_7d ?? 0 }))
        .sort((a, b) => a.changePercent - b.changePercent)
        .slice(0, 10);
    } else if (activeTab === "52W High") {
      list = list.filter((s) => {
        const livePrice = prices[s.ticker]?.price ?? s.price;
        return livePrice >= s.high_52 * 0.98;
      });
    } else if (activeTab === "52W Low") {
      list = list.filter((s) => {
        const livePrice = prices[s.ticker]?.price ?? s.price;
        return livePrice <= s.low_52 * 1.02;
      });
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
    }

    return list;
  }, [stocks, filtered, activeTab, prices, search]);

  const handleTradeSuccess = useCallback(() => fetchStocks(), [fetchStocks]);

  return (
    <div className="page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Markets</h1>
          <p className="page-subtitle">Nifty 50 — Live prices updated every 5 seconds</p>
        </div>
        <div style={{ display: "flex", gap: ".75rem", alignItems: "center", flexWrap: "wrap" }}>
          <input id="stock-search" className="search-input" style={{ minWidth: 280, flex: "unset" }}
            type="text" placeholder="🔍  Search ticker or company…"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn-secondary" onClick={() => setAdvOpen((o) => !o)}>
            {advOpen ? "▲ Hide" : "⚙ Filter"}
          </button>
          {filtered && <button className="btn-secondary" onClick={clearFilter}>✕ Clear</button>}
        </div>
      </div>

      {advOpen && (
        <form className="adv-filter-panel" onSubmit={handleAdvFilter}>
          {[["minEps","Min EPS"],["maxEps","Max EPS"],["minPe","Min P/E"],["maxPe","Max P/E"]].map(([k, label]) => (
            <label key={k}>
              <span>{label}</span>
              <input type="number" value={advFilter[k]} onChange={(e) => setAdvFilter((f) => ({ ...f, [k]: e.target.value }))} />
            </label>
          ))}
          <button type="submit" className="btn-primary" style={{ alignSelf: "flex-end" }}>Apply</button>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="market-tabs">
        {["All", "Top Gainers", "Top Losers", "52W High", "52W Low"].map(tab => (
          <button
            key={tab}
            className={`market-tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="market-list"><SkeletonTableRows rows={10} cols={5} /></div>
      ) : displayed.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">🔍</div><p>No stocks match your filter criteria.</p></div>
      ) : (
        <div className="market-list">
          {displayed.map((s) => {
            const live = prices[s.ticker];
            const displayPrice  = live?.price ?? s.price;
            const changePercent = live?.changePercent ?? 0;
            const flash = flashMap[s.ticker];

            return (
              <div
                key={s.ticker}
                className={`stock-row ${flash ? `flash-${flash}` : ""}`}
                onClick={() => navigate(`/stock/${s.ticker}`)}
              >
                <div className="stock-row-left">
                  <div className="stock-avatar">{s.ticker.slice(0, 2)}</div>
                  <div>
                    <div className="stock-ticker">{s.ticker.replace(".NS", "")}</div>
                    <div className="stock-name">{s.name}</div>
                  </div>
                </div>

                <div className="stock-sparkline" onClick={(e) => e.stopPropagation()}>
                  <Sparkline ticker={s.ticker} />
                </div>

                <div className="stock-row-right">
                  <div className="stock-price">₹{displayPrice.toLocaleString("en-IN", {minimumFractionDigits: 2})}</div>
                  <div className={`stock-change ${changePercent >= 0 ? "positive" : "negative"}`}>
                    {changePercent >= 0 ? "▲" : "▼"} {Math.abs(changePercent).toFixed(2)}%
                  </div>
                </div>

                <div className="market-row-actions" onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <button className="btn-watch" onClick={() => toggleWatchlist(s.ticker)}
                    title={watchlist.has(s.ticker) ? "Remove from watchlist" : "Add to watchlist"}>
                    {watchlist.has(s.ticker) ? "♥" : "♡"}
                  </button>
                  <button className="trade-btn" onClick={() => setTradeTarget(s)}>
                    Trade
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tradeTarget && (
        <TradeModal
          stock={{ ...tradeTarget, price: prices[tradeTarget.ticker]?.price ?? tradeTarget.price }}
          onClose={() => setTradeTarget(null)}
          onSuccess={handleTradeSuccess}
        />
      )}
    </div>
  );
};

export default BuyStocks;
