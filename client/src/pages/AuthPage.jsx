import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";
import api from "../api/axiosClient";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp } from "lucide-react";

// Tab slide animation
const variants = {
  enter: (dir) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "signup" ? "signup" : "login";
  const [tab, setTab] = useState(initialTab);
  const [dir, setDir] = useState(1);
  const navigate = useNavigate();
  const { login, signup, user } = useAuth();
  const { showToast } = useToast();

  // Already logged in → go to dashboard
  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [navigate, user]);

  const switchTab = (next) => {
    setDir(next === "signup" ? 1 : -1);
    setTab(next);
  };

  return (
    <div className="auth-page">
      {/* LEFT DECORATIVE PANEL */}
      <div className="auth-left">
        <Link to="/" className="auth-logo" style={{ textDecoration: "none" }}>
          Stock<span>Tracker</span>
        </Link>
        <p className="auth-tagline">Your virtual trading desk. Real market data. Zero risk.</p>

        {/* Glassmorphic portfolio preview card wrapper */}
        <div className="auth-preview-card-wrapper" style={{ position: "relative", width: "100%", maxWidth: "420px", margin: "0 auto" }}>
          <div className="auth-preview-card">
            <div className="apc-header">
              <span>My Portfolio</span>
              <span className="apc-live">
                <span className="live-dot" /> Live
              </span>
            </div>
            <div className="apc-value">₹12,847.50</div>
            <div className="apc-pnl positive">▲ ₹2,847.50 (28.4%)</div>
            <div className="apc-stocks">
              {["RELIANCE", "TCS", "INFY"].map((t, i) => (
                <div key={t} className="apc-stock">
                  <span>{t}</span>
                  <span className={i === 2 ? "negative" : "positive"}>
                    {i === 2 ? "-2.1%" : `+${(i + 1) * 4.2}%`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Floating stat badges */}
          <div className="auth-float-badge badge-1">🏆 Rank #3 on Leaderboard</div>
          <div className="auth-float-badge badge-2">⚡ Limit order filled — TCS @ ₹3,900</div>
        </div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div className="auth-right">
        <div className="auth-tabs">
          <button className={tab === "login" ? "active" : ""} onClick={() => switchTab("login")}>
            Login
          </button>
          <button className={tab === "signup" ? "active" : ""} onClick={() => switchTab("signup")}>
            Sign Up
          </button>
        </div>

        <div className="auth-form-wrap" style={{ width: "100%", maxWidth: 360 }}>
          <AnimatePresence mode="wait" custom={dir}>
            {tab === "login" ? (
              <motion.div
                key="login"
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <LoginForm onSuccess={() => navigate("/dashboard")} showToast={showToast} login={login} />
              </motion.div>
            ) : (
              <motion.div
                key="signup"
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <SignupForm onSuccess={() => navigate("/dashboard")} showToast={showToast} signup={signup} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="auth-switch-hint" style={{ marginTop: "1.5rem", fontSize: "0.82rem", color: "#8B92A8" }}>
          {tab === "login" ? (
            <>
              No account?{" "}
              <button
                className="auth-switch-link"
                style={{ background: "none", border: "none", color: "#00C853", cursor: "pointer", fontWeight: 600, padding: 0 }}
                onClick={() => switchTab("signup")}
              >
                Create one free →
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                className="auth-switch-link"
                style={{ background: "none", border: "none", color: "#00C853", cursor: "pointer", fontWeight: 600, padding: 0 }}
                onClick={() => switchTab("login")}
              >
                Sign in →
              </button>
            </>
          )}
        </p>

        <Link
          to="/forgot-password"
          className="auth-forgot-link"
          style={{ marginTop: "1rem", fontSize: "0.82rem", color: "#8B92A8", textDecoration: "none" }}
        >
          Forgot password?
        </Link>
      </div>
    </div>
  );
}

/* ─── Login sub-form ─────────────────────────────────────────────────────── */
function LoginForm({ onSuccess, showToast, login }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      onSuccess();
    } catch (err) {
      showToast(err.response?.data?.message || "Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-inner-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      <p className="auth-form-title" style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff", marginBottom: "1.25rem", textAlign: "center" }}>
        Sign in to your account
      </p>
      <input
        id="login-email"
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoFocus
      />
      <input
        id="login-password"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit" className="btn-primary" style={{ padding: "0.8rem", fontWeight: 600 }} disabled={loading}>
        {loading ? "Signing in..." : "Sign In →"}
      </button>
    </form>
  );
}

/* ─── Signup sub-form ────────────────────────────────────────────────────── */
function SignupForm({ onSuccess, showToast, signup }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [brokerageId, setBrokerId] = useState("");
  const [brokers, setBrokers] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/brokers")
      .then((r) => setBrokers(r.data))
      .catch(() => {
        showToast("Could not load brokers", "error");
        setBrokers([]);
      });
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup({ name, email, password, brokerage_id: brokerageId });
      onSuccess();
    } catch (err) {
      showToast(err.response?.data?.message || "Signup failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-inner-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      <p className="auth-form-title" style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff", marginBottom: "1.25rem", textAlign: "center" }}>
        Create your free account
      </p>
      <input
        id="signup-name"
        type="text"
        placeholder="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        autoFocus
      />
      <input
        id="signup-email"
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        id="signup-password"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {brokers === null ? (
        <select disabled style={{ opacity: 0.6 }}>
          <option>Loading brokers…</option>
        </select>
      ) : (
        <select id="signup-broker" value={brokerageId} onChange={(e) => setBrokerId(e.target.value)} required>
          <option value="" disabled>Select a brokerage</option>
          {brokers.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
      )}
      <button
        type="submit"
        className="btn-primary"
        style={{ padding: "0.8rem", fontWeight: 600 }}
        disabled={loading || brokers === null}
      >
        {loading ? "Creating..." : "Create Account →"}
      </button>
    </form>
  );
}
