import { Link, useNavigate, useLocation } from "react-router-dom";
import { Sun, Moon, User } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useSocket } from "../context/useSocket";
import { useTheme } from "../context/useTheme";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { connected }    = useSocket();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getLinkClass = (path) => {
    return `nav-link ${location.pathname === path ? "nav-link-active" : ""}`;
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">StockTracker</Link>

      {user ? (
        <>
          <div className="navbar-links">
            <Link to="/dashboard" className={getLinkClass("/dashboard")}>Dashboard</Link>
            <Link to="/portfolio" className={getLinkClass("/portfolio")}>Portfolio</Link>
            <Link to="/buy-stocks" className={getLinkClass("/buy-stocks")}>Markets</Link>
            <Link to="/transactions" className={getLinkClass("/transactions")}>History</Link>
            <Link to="/watchlist" className={getLinkClass("/watchlist")}>Watchlist</Link>
            <Link to="/orders" className={getLinkClass("/orders")}>Orders</Link>
            <Link to="/leaderboard" className={getLinkClass("/leaderboard")}>Leaderboard</Link>
            {user.is_admin && <Link to="/admin" className={getLinkClass("/admin")}>Admin</Link>}
          </div>

          {/* Search / Palette trigger */}
          <div
            className="nav-search-hint"
            onClick={() => window.dispatchEvent(new Event("openPalette"))}
          >
            <span>🔍 Search...</span>
            <kbd>⌘K</kbd>
          </div>

          <div className="navbar-right">
            <span className="nav-balance-chip">₹{user.balance?.toLocaleString("en-IN", {minimumFractionDigits: 2})}</span>

            <span
              className="live-badge"
              title={connected ? "Live prices connected" : "Connecting…"}
            >
              <span className="live-dot">●</span>
              {connected ? "Live" : "Connecting…"}
            </span>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={theme === "dark" ? "Switch to Light mode" : "Switch to Dark mode"}
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid var(--border-bright)",
                borderRadius: "8px",
                color: "var(--text-secondary)",
                padding: "0.3rem 0.5rem",
                display: "flex",
                alignItems: "center",
                transition: "all 0.15s",
              }}
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* Profile */}
            <Link
              to="/profile"
              title="Profile"
              style={{
                background: "rgba(124,127,255,0.12)",
                border: "1px solid rgba(124,127,255,0.25)",
                borderRadius: "8px",
                color: "var(--accent-purple)",
                padding: "0.3rem 0.5rem",
                display: "flex",
                alignItems: "center",
              }}
            >
              <User size={15} />
            </Link>

            <button
              className="btn-secondary"
              style={{ padding: ".3rem .85rem", borderRadius: "20px", fontSize: ".8rem" }}
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </>
      ) : (
        <div className="navbar-links">
          <Link to="/auth?tab=login" className="nav-link">Login</Link>
          <Link to="/auth?tab=signup" className="nav-link">Signup</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
