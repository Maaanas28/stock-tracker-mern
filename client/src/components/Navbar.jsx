import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Sun, Moon, User, ChevronDown } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useSocket } from "../context/useSocket";
import { useTheme } from "../context/useTheme";

const PRIMARY_LINKS = [
  { to: "/dashboard",        label: "Dashboard"    },
  { to: "/buy-stocks",       label: "Markets"      },
  { to: "/portfolio",        label: "Portfolio"    },
  { to: "/intraday-trading", label: "Intraday"     },
  { to: "/mutual-funds",     label: "Funds"        },
  { to: "/ipos",             label: "IPOs"         },
];

const MORE_LINKS = [
  { to: "/learning-hub",  label: "🎓 Learning Hub"  },
  { to: "/watchlist",     label: "👁  Watchlist"     },
  { to: "/orders",        label: "📋 Orders"         },
  { to: "/leaderboard",   label: "🏆 Leaderboard"    },
  { to: "/transactions",  label: "📜 History"        },
];

const Navbar = () => {
  const { user, logout }       = useAuth();
  const { connected, marketOpen } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const navigate               = useNavigate();
  const location               = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  const handleLogout = () => { logout(); navigate("/"); };
  const isActive = (path) => location.pathname === path;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close dropdown on route change
  useEffect(() => { setMoreOpen(false); }, [location.pathname]);

  return (
    <nav className="navbar">
      {/* Brand */}
      <Link to="/" className="navbar-brand" style={{ flexShrink: 0 }}>
        Stock<span style={{ color: "var(--accent-green)" }}>Tracker</span>
      </Link>

      {user ? (
        <>
          {/* ── Nav Links (no overflow:hidden so dropdown can escape) ── */}
          <div style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
            {PRIMARY_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                style={{
                  padding: "0.3rem 0.65rem",
                  borderRadius: "6px",
                  fontSize: "0.78rem",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                  color: isActive(to) ? "var(--text-primary)" : "var(--text-secondary)",
                  background: isActive(to) ? "rgba(124,127,255,0.12)" : "transparent",
                  transition: "all 0.15s",
                  textDecoration: "none",
                }}
                onMouseEnter={e => { if (!isActive(to)) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "var(--text-primary)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = isActive(to) ? "rgba(124,127,255,0.12)" : "transparent"; e.currentTarget.style.color = isActive(to) ? "var(--text-primary)" : "var(--text-secondary)"; }}
              >
                {label}
              </Link>
            ))}

            {/* More dropdown — positioned relative to this wrapper, NOT clipped */}
            <div ref={moreRef} style={{ position: "relative" }}>
              <button
                onClick={() => setMoreOpen(o => !o)}
                style={{
                  display: "flex", alignItems: "center", gap: "3px",
                  padding: "0.3rem 0.65rem", borderRadius: "6px",
                  fontSize: "0.78rem", fontWeight: 500, cursor: "pointer",
                  background: (moreOpen || MORE_LINKS.some(l => isActive(l.to))) ? "rgba(124,127,255,0.12)" : "transparent",
                  color: (moreOpen || MORE_LINKS.some(l => isActive(l.to))) ? "var(--text-primary)" : "var(--text-secondary)",
                  border: "none", whiteSpace: "nowrap",
                  transition: "all 0.15s",
                }}
              >
                More
                <ChevronDown
                  size={11}
                  style={{
                    opacity: 0.7,
                    transform: moreOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s"
                  }}
                />
              </button>

              {/* Dropdown panel */}
              {moreOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 6px)",
                    left: 0,
                    minWidth: "180px",
                    background: "rgba(11,14,22,0.98)",
                    border: "1px solid var(--border-bright)",
                    borderRadius: "12px",
                    boxShadow: "0 20px 48px rgba(0,0,0,0.7)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    zIndex: 9999,
                    padding: "0.4rem",
                    overflow: "visible",
                  }}
                >
                  {MORE_LINKS.map(({ to, label }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setMoreOpen(false)}
                      style={{
                        display: "block",
                        padding: "0.55rem 0.9rem",
                        fontSize: "0.82rem",
                        fontWeight: isActive(to) ? 600 : 400,
                        color: isActive(to) ? "var(--accent-purple)" : "var(--text-secondary)",
                        background: isActive(to) ? "rgba(124,127,255,0.1)" : "transparent",
                        borderRadius: "8px",
                        textDecoration: "none",
                        transition: "all 0.12s",
                        letterSpacing: "0.01em",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "var(--text-primary)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = isActive(to) ? "rgba(124,127,255,0.1)" : "transparent"; e.currentTarget.style.color = isActive(to) ? "var(--accent-purple)" : "var(--text-secondary)"; }}
                    >
                      {label}
                    </Link>
                  ))}
                  {user.is_admin && (
                    <>
                      <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "0.3rem 0" }} />
                      <Link
                        to="/admin"
                        onClick={() => setMoreOpen(false)}
                        style={{ display: "block", padding: "0.55rem 0.9rem", fontSize: "0.82rem", color: "var(--accent-red)", borderRadius: "8px", textDecoration: "none" }}
                      >
                        ⚙️ Admin Panel
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Centre: Search palette trigger ── */}
          <div
            onClick={() => window.dispatchEvent(new Event("openPalette"))}
            style={{
              flex: "1 1 auto",
              maxWidth: "200px",
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.3rem 0.75rem",
              borderRadius: "8px",
              border: "1px solid var(--border-bright)",
              background: "rgba(0,0,0,0.28)",
              cursor: "pointer",
              fontSize: "0.74rem",
              color: "var(--text-dim)",
              gap: "0.5rem",
              whiteSpace: "nowrap",
              transition: "border-color 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent-purple)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border-bright)"}
          >
            <span>🔍 Search stocks…</span>
            <kbd style={{
              fontSize: "0.6rem", padding: "0.05rem 0.32rem",
              background: "rgba(255,255,255,0.06)", border: "1px solid var(--border-bright)",
              borderRadius: "4px", color: "var(--text-dim)", fontFamily: "inherit"
            }}>⌘K</kbd>
          </div>

          {/* ── Right: balance · live · theme · profile · logout ── */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexShrink: 0 }}>
            <span style={{
              fontSize: "0.8rem", fontWeight: 700, color: "var(--accent-green)",
              background: "rgba(0,230,118,0.08)", border: "1px solid rgba(0,230,118,0.2)",
              padding: "0.25rem 0.7rem", borderRadius: "20px", whiteSpace: "nowrap",
            }}>
              ₹{user.balance?.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>

            <span
              title={!marketOpen ? "Market is closed" : connected ? "Live prices active" : "Connecting…"}
              style={{
                fontSize: "0.68rem", fontWeight: 700,
                color: !marketOpen ? "#FFB300" : "var(--accent-green)",
                background: !marketOpen ? "rgba(255,179,0,0.07)" : "rgba(0,230,118,0.07)",
                border: `1px solid ${!marketOpen ? "rgba(255,179,0,0.2)" : "rgba(0,230,118,0.18)"}`,
                padding: "0.22rem 0.55rem", borderRadius: "20px",
                display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap",
              }}
            >
              <span style={{
                display: "inline-block", width: 6, height: 6, borderRadius: "50%",
                background: !marketOpen ? "#FFB300" : "var(--accent-green)",
                animation: marketOpen ? "pulse-live 1.5s infinite" : "none"
              }} />
              {!marketOpen ? "Closed" : connected ? "Live" : "…"}
            </span>

            <button
              onClick={toggleTheme}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              style={{
                display: "flex", alignItems: "center",
                background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-bright)",
                borderRadius: "7px", color: "var(--text-secondary)",
                padding: "0.28rem 0.45rem", cursor: "pointer", transition: "all 0.15s",
              }}
            >
              {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
            </button>

            <Link
              to="/profile"
              title="Profile"
              style={{
                display: "flex", alignItems: "center",
                background: "rgba(124,127,255,0.08)", border: "1px solid rgba(124,127,255,0.22)",
                borderRadius: "7px", color: "var(--accent-purple)", padding: "0.28rem 0.45rem",
              }}
            >
              <User size={13} />
            </Link>

            <button
              onClick={handleLogout}
              style={{
                padding: "0.28rem 0.75rem", borderRadius: "20px", fontSize: "0.75rem",
                background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-bright)",
                color: "var(--text-secondary)", cursor: "pointer", whiteSpace: "nowrap",
                transition: "all 0.15s",
              }}
            >
              Logout
            </button>
          </div>
        </>
      ) : (
        <div style={{ display: "flex", gap: "0.75rem", marginLeft: "auto" }}>
          <Link to="/auth?tab=login" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", padding: "0.3rem 0.75rem", borderRadius: "6px", textDecoration: "none" }}>Login</Link>
          <Link to="/auth?tab=signup" className="btn-primary" style={{ fontSize: "0.83rem", padding: "0.3rem 0.9rem" }}>Get Started</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
