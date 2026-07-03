import { useEffect, useState, useRef } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { TrendingUp, Bot, Zap, Trophy } from "lucide-react";
import { useAuth } from "../context/useAuth";
import GlobeScene from "../components/GlobeScene";
import TickerTape from "../components/TickerTape";

function AnimatedCounter({ target, prefix = "", suffix = "" }) {
  const isNumeric = !isNaN(parseFloat(target)) && isFinite(target);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isNumeric || !isInView) return;
    const numericTarget = parseFloat(target);
    let start = 0;
    const duration = 1500;
    const increment = numericTarget / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= numericTarget) {
        setCount(numericTarget);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target, isNumeric]);

  if (!isNumeric) {
    return <span ref={ref}>{target}</span>;
  }

  return (
    <span ref={ref}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const featuresList = [
    {
      icon: <TrendingUp size={20} style={{ color: "#00C853" }} />,
      title: "Candlestick Charts",
      desc: "TradingView-grade OHLC charts with 1D–1Y timeframes and live price updates."
    },
    {
      icon: <Bot size={20} style={{ color: "#00C853" }} />,
      title: "AI Portfolio Insights",
      desc: "Groq Llama 3.3 analyzes your holdings and generates plain-English strategy notes."
    },
    {
      icon: <Zap size={20} style={{ color: "#00C853" }} />,
      title: "Limit Orders",
      desc: "Place limit orders that auto-fill the moment live prices hit your target price."
    },
    {
      icon: <Trophy size={20} style={{ color: "#00C853" }} />,
      title: "Live Leaderboard",
      desc: "Compete with other traders. Real-time rankings by total portfolio value."
    }
  ];

  return (
    <div className="landing-container">
      {/* Navbar */}
      <header className="landing-navbar">
        <div className="navbar-logo" onClick={() => navigate("/")}>
          Stock<span style={{ color: "#00C853" }}>Tracker</span>
        </div>
        <div className="navbar-actions">
          <button className="btn-ghost" onClick={() => navigate("/auth?tab=login")}>
            Login
          </button>
          <button className="btn-primary" onClick={() => navigate("/auth?tab=signup")}>
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-bg-glow" />

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="hero-badge">
            <span className="live-dot" /> LIVE MARKET SIMULATION
          </div>

          <h1>
            Trade the markets.<br />
            <span className="hero-gradient-text">Learn to win.</span>
          </h1>

          <p>
            A real-time paper trading simulator with AI-powered insights,
            candlestick charts, limit orders, and a live leaderboard.
            Zero risk. Maximum learning.
          </p>

          <div className="hero-cta-row">
            <button className="btn-primary" onClick={() => navigate("/auth?tab=signup")}>
              Start Trading Free
            </button>
            <button className="btn-ghost" onClick={() => navigate("/auth?tab=login")}>
              View Demo →
            </button>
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

      {/* Stats Strip */}
      <section className="landing-stats">
        <div className="stat-item">
          <span className="stat-val">
            <AnimatedCounter target="50" suffix="+" />
          </span>
          <span className="stat-lbl">Nifty 50 stocks</span>
        </div>
        <div className="stat-item">
          <span className="stat-val">
            <AnimatedCounter target="10000" prefix="₹" />
          </span>
          <span className="stat-lbl">Virtual starting funds</span>
        </div>
        <div className="stat-item">
          <span className="stat-val">
            <AnimatedCounter target="5" suffix="s" />
          </span>
          <span className="stat-lbl">Price refresh rate</span>
        </div>
        <div className="stat-item">
          <span className="stat-val">
            <AnimatedCounter target="AI" />
          </span>
          <span className="stat-lbl">Groq-powered insights</span>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="landing-features">
        {featuresList.map((f, i) => (
          <motion.div
            key={i}
            className="feature-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
          >
            <div className="feature-icon-wrapper">
              {f.icon}
            </div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; {new Date().getFullYear()} StockTracker. All virtual trading is simulated for educational purposes.</p>
      </footer>
    </div>
  );
}
