import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const pages = [
  { label: "📊 Dashboard", path: "/dashboard" },
  { label: "📈 Markets", path: "/buy-stocks" },
  { label: "💼 Portfolio", path: "/portfolio" },
  { label: "📜 Transaction History", path: "/transactions" },
  { label: "♥ Watchlist", path: "/watchlist" },
  { label: "⏳ Limit Orders", path: "/orders" },
  { label: "🏆 Leaderboard", path: "/leaderboard" },
  { label: "👤 Profile", path: "/profile" },
];

export default function CommandPalette({ stocks, onClose }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const navigate = useRef(useNavigate());
  const listRef = useRef();

  const results = query.trim().length < 1 ? pages : [
    ...pages.filter(p => p.label.toLowerCase().includes(query.toLowerCase())),
    ...stocks.filter(s =>
      s.ticker.toLowerCase().includes(query.toLowerCase()) ||
      s.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 8).map(s => ({
      label: `🪙 ${s.ticker} — ${s.name}`,
      path: `/stock/${s.ticker}`
    }))
  ];

  // Adjust selection out-of-bounds on results change
  useEffect(() => {
    setSelected(0);
  }, [query]);

  // Keyboard controls
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((i) => Math.min(i + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (results[selected]) {
          navigate.current(results[selected].path);
          onClose();
        }
      }
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [results, selected, onClose]);

  // Scroll active item into view inside the list
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector(".selected");
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selected]);

  return (
    <div className="command-overlay" onClick={onClose}>
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          placeholder="Search stocks or navigate pages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ul ref={listRef}>
          {results.length === 0 ? (
            <li className="no-results">No results found</li>
          ) : (
            results.map((r, i) => (
              <li
                key={r.path}
                className={i === selected ? "selected" : ""}
                onClick={() => {
                  navigate.current(r.path);
                  onClose();
                }}
                onMouseEnter={() => setSelected(i)}
              >
                {r.label}
              </li>
            ))
          )}
        </ul>
        <div className="command-palette-footer">
          <span>↑↓ to navigate</span>
          <span>↵ to select</span>
          <span>esc to close</span>
        </div>
      </div>
    </div>
  );
}
