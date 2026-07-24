import { useEffect, useState, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  TrendingUp, Bot, Zap, Trophy, BookOpen, BarChart2,
  Layers, Clock, ArrowUpRight, Shield, ChevronRight
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import GlobeScene from "../components/GlobeScene";
import TickerTape from "../components/TickerTape";

function AnimatedCounter({ target, prefix = "", suffix = "" }) {
  const isNumeric = !isNaN(parseFloat(target)) && isFinite(target);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -50px 0px" });
  const [count, setCount] = useState(isNumeric ? 0 : target);

  useEffect(() => {
    if (!isNumeric || !isInView) return;
    const numericTarget = parseFloat(target);
    let start = 0;
    const duration = 1800;
    const steps = 60;
    const increment = numericTarget / steps;
    const interval = duration / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= numericTarget) {
        setCount(numericTarget);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, interval);
    return () => clearInterval(timer);
  }, [isInView, target, isNumeric]);

  return (
    <span ref={ref}>
      {prefix}{isNumeric ? count.toLocaleString() : count}{suffix}
    </span>
  );
}

const FEATURES = [
  {
    icon: <TrendingUp size={22} style={{ color: "#00C853" }} />,
    title: "Candlestick Charts",
    desc: "TradingView-grade OHLC charts with 1D–1Y timeframes, live price ticks, and volume overlays."
  },
  {
    icon: <Clock size={22} style={{ color: "#7C7FFF" }} />,
    title: "Intraday & 5× Leverage",
    desc: "Practice day-trading with 5× buying power. Go LONG or SHORT on any Nifty 50 stock."
  },
  {
    icon: <Layers size={22} style={{ color: "#5C9EFF" }} />,
    title: "Mutual Funds & SIPs",
    desc: "Explore real mutual fund categories, invest lump-sum or set up monthly SIP plans."
  },
  {
    icon: <BarChart2 size={22} style={{ color: "#FFB300" }} />,
    title: "IPO Applications",
    desc: "Apply for upcoming IPOs in lots, experience allotment lottery draws, and track listing gains."
  },
  {
    icon: <Bot size={22} style={{ color: "#00E5FF" }} />,
    title: "AI Investing Coach",
    desc: "Groq Llama 3.3 analyses your portfolio and grades your trading strategy with actionable advice."
  },
  {
    icon: <Zap size={22} style={{ color: "#FF5370" }} />,
    title: "Limit Orders",
    desc: "Place limit orders that auto-fill the moment live prices hit your target — just like real brokers."
  },
  {
    icon: <BookOpen size={22} style={{ color: "#00C853" }} />,
    title: "Learning Academy",
    desc: "Read in-depth guides on every market instrument, take quizzes, and earn ₹1,000 cash rewards."
  },
  {
    icon: <Trophy size={22} style={{ color: "#FFB300" }} />,
    title: "Live Leaderboard",
    desc: "Compete with other traders. Real-time rankings by total portfolio value."
  }
];

const STATS = [
  { val: "55", suffix: "+", lbl: "Stocks & ETFs" },
  { val: "10000", prefix: "₹", lbl: "Virtual starting funds" },
  { val: "5", suffix: "s", lbl: "Price refresh interval" },
  { val: "5", suffix: "×", lbl: "Intraday leverage" },
];

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="landing-container">
      {/* ── Navbar ── */}
      <header className="landing-navbar">
        <div className="navbar-logo" onClick={() => navigate("/")}>
          Stock<span style={{ color: "#00C853" }}>Tracker</span>
        </div>
        <nav style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
          <a href="#features" style={{ color: "#8B92A8", fontSize: "0.88rem", textDecoration: "none" }} onClick={e => { e.preventDefault(); document.getElementById("features")?.scrollIntoView({ behavior: "smooth" }); }}>Features</a>
          <a href="#learn" style={{ color: "#8B92A8", fontSize: "0.88rem", textDecoration: "none" }} onClick={e => { e.preventDefault(); document.getElementById("learn")?.scrollIntoView({ behavior: "smooth" }); }}>Academy</a>
        </nav>
        <div className="navbar-actions">
          <button className="btn-ghost" onClick={() => navigate("/auth?tab=login")}>Login</button>
          <button className="btn-primary" onClick={() => navigate("/auth?tab=signup")}>Get Started Free</button>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="landing-hero">
        <div className="hero-bg-glow" />
        <div className="hero-bg-glow" style={{ right: "-10%", left: "auto", background: "radial-gradient(circle, rgba(92,158,255,0.05) 0%, transparent 70%)" }} />

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="hero-badge">
            <span className="live-dot" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#00C853", animation: "pulse-live 1.5s infinite", boxShadow: "0 0 6px #00C853" }} />
            LIVE MARKET SIMULATION
          </div>

          <h1>
            Trade the markets.<br />
            <span className="hero-gradient-text">Learn to win.</span>
          </h1>

          <p>
            A complete paper trading platform — stocks, intraday, mutual funds,
            ETFs, IPOs — powered by real market data and an AI investing coach.
            Zero risk. Maximum learning.
          </p>

          <div className="hero-cta-row">
            <button className="btn-primary" style={{ padding: "0.75rem 1.75rem", fontSize: "0.95rem", borderRadius: "10px" }} onClick={() => navigate("/auth?tab=signup")}>
              Start Trading Free <ChevronRight size={16} style={{ display: "inline", marginLeft: "0.2rem" }} />
            </button>
            <button className="btn-ghost" style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem" }} onClick={() => navigate("/auth?tab=login")}>
              Sign In →
            </button>
          </div>

          {/* Social proof chips */}
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "2rem", flexWrap: "wrap" }}>
            {["📈 Nifty 50 Stocks", "🏦 Mutual Funds", "🚀 IPO Listings", "⚡ Intraday 5× Leverage"].map(label => (
              <span key={label} style={{ fontSize: "0.72rem", color: "#8B92A8", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", padding: "0.25rem 0.65rem", borderRadius: "20px" }}>
                {label}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="hero-globe"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <GlobeScene />
        </motion.div>

        <TickerTape />
      </section>

      {/* ── Stats Strip ── */}
      <section className="landing-stats">
        {STATS.map((s, i) => (
          <div key={i} className="stat-item">
            <span className="stat-val">
              <AnimatedCounter target={s.val} prefix={s.prefix || ""} suffix={s.suffix || ""} />
            </span>
            <span className="stat-lbl">{s.lbl}</span>
          </div>
        ))}
      </section>

      {/* ── Features ── */}
      <section className="landing-features" id="features">
        {FEATURES.map((f, i) => (
          <motion.div
            key={i}
            className="feature-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (i % 4) * 0.1, duration: 0.5 }}
          >
            <div className="feature-icon-wrapper">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* ── Learn CTA Banner ── */}
      <section id="learn" style={{ margin: "0 6% 5rem", padding: "3rem", borderRadius: "20px", background: "linear-gradient(135deg, rgba(124,127,255,0.08) 0%, rgba(0,200,83,0.06) 100%)", border: "1px solid rgba(124,127,255,0.15)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.5rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <BookOpen size={18} style={{ color: "#7C7FFF" }} />
            <span style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: "#7C7FFF" }}>Investing Academy</span>
          </div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fff", marginBottom: "0.5rem", lineHeight: 1.2 }}>
            Learn before you earn.
          </h2>
          <p style={{ fontSize: "0.9rem", color: "#8B92A8", maxWidth: "450px" }}>
            Read detailed guides on stocks, intraday, mutual funds, SIPs, ETFs and IPOs. Complete quizzes and earn ₹1,000 virtual cash rewards.
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ padding: "0.75rem 2rem", fontSize: "0.9rem", borderRadius: "10px", flexShrink: 0 }}
          onClick={() => navigate("/auth?tab=signup")}
        >
          Start Learning Free <ArrowUpRight size={16} style={{ display: "inline", marginLeft: "0.25rem" }} />
        </button>
      </section>

      {/* ── Feature Highlight Rows ── */}
      <section style={{ padding: "2rem 6% 5rem", display: "flex", flexDirection: "column", gap: "5rem" }}>
        {/* Row 1: AI Coach */}
        <div style={{ display: "flex", alignItems: "center", gap: "4rem", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "280px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "1px", padding: "0.25rem 0.75rem", borderRadius: "20px", textTransform: "uppercase", marginBottom: "1rem" }}>
              <Bot size={12} /> AI-Powered
            </div>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: "1rem" }}>
              Your personal<br />AI Investing Coach
            </h2>
            <p style={{ fontSize: "0.9rem", color: "#8B92A8", lineHeight: 1.7, marginBottom: "1.5rem" }}>
              Our Groq-powered Llama 3.3 AI analyses your entire portfolio — stocks, mutual funds, intraday positions — and gives you a letter grade plus personalised recommendations to improve your trading strategy.
            </p>
            <button className="btn-ghost" style={{ fontSize: "0.85rem" }} onClick={() => navigate("/auth?tab=signup")}>Get started →</button>
          </div>
          <div style={{ flex: 1, minWidth: "260px" }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "16px", padding: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(124,127,255,0.15)", border: "2px solid var(--accent-purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: 900, color: "var(--accent-purple)", flexShrink: 0 }}>A</div>
                <div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fff" }}>Coach Assessment</div>
                  <div style={{ fontSize: "0.75rem", color: "#8B92A8" }}>Portfolio well diversified across sectors</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#00E676", fontWeight: 700, marginBottom: "0.3rem" }}>✓ Strengths</div>
                  {["Diversified holdings", "Active SIP running"].map(s => <div key={s} style={{ fontSize: "0.72rem", color: "#8B92A8", paddingLeft: "0.5rem" }}>• {s}</div>)}
                </div>
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#FF5370", fontWeight: 700, marginBottom: "0.3rem" }}>⚠ Improve</div>
                  {["Consider ETF exposure", "Reduce cash idle"].map(s => <div key={s} style={{ fontSize: "0.72rem", color: "#8B92A8", paddingLeft: "0.5rem" }}>• {s}</div>)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: IPO + MF */}
        <div style={{ display: "flex", alignItems: "center", gap: "4rem", flexWrap: "wrap-reverse" }}>
          <div style={{ flex: 1, minWidth: "260px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {["🚀 IPO Applications", "🏦 Mutual Funds", "⚡ Intraday Leverage", "📊 ETFs"].map((item) => (
              <div key={item} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "1rem", fontSize: "0.82rem", color: "#8B92A8", fontWeight: 500 }}>
                {item}
              </div>
            ))}
          </div>
          <div style={{ flex: 1, minWidth: "280px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "rgba(255,179,0,0.08)", border: "1px solid rgba(255,179,0,0.2)", color: "#FFB300", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "1px", padding: "0.25rem 0.75rem", borderRadius: "20px", textTransform: "uppercase", marginBottom: "1rem" }}>
              <Shield size={12} /> Complete Platform
            </div>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: "1rem" }}>
              Every investment<br />instrument in one place
            </h2>
            <p style={{ fontSize: "0.9rem", color: "#8B92A8", lineHeight: 1.7, marginBottom: "1.5rem" }}>
              From Nifty 50 delivery trades to intraday short-selling, from monthly SIP plans to IPO lot applications — practice every real-world investing strategy safely with ₹10,000 in virtual capital.
            </p>
            <button className="btn-ghost" style={{ fontSize: "0.85rem" }} onClick={() => navigate("/auth?tab=signup")}>Explore all features →</button>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{ textAlign: "center", padding: "4rem 6% 6rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(0,200,83,0.08)", border: "1px solid rgba(0,200,83,0.25)", color: "#00C853", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "1px", padding: "0.3rem 1rem", borderRadius: "20px", textTransform: "uppercase", marginBottom: "1.5rem" }}>
          <span className="live-dot" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#00C853" }} />
          Ready to start?
        </div>
        <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: "1rem" }}>
          Start trading for free.<br />
          <span style={{ background: "linear-gradient(135deg, #00C853, #7C7FFF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>No money. No risk.</span>
        </h2>
        <p style={{ color: "#8B92A8", fontSize: "1rem", marginBottom: "2.5rem" }}>Join the platform. Get ₹10,000 virtual cash. Start learning immediately.</p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" style={{ padding: "0.85rem 2.25rem", fontSize: "1rem", borderRadius: "12px" }} onClick={() => navigate("/auth?tab=signup")}>
            Create Free Account →
          </button>
          <button className="btn-ghost" style={{ padding: "0.85rem 2rem", fontSize: "1rem" }} onClick={() => navigate("/auth?tab=login")}>
            Sign In
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <p>© {new Date().getFullYear()} StockTracker · Paper trading for educational purposes only · Market data may be delayed</p>
      </footer>
    </div>
  );
}
