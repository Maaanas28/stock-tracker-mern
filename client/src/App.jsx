import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import { ToastProvider } from "./context/ToastContext";
import { SocketProvider } from "./context/SocketContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useSocket } from "./context/useSocket";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import AIChatWidget from "./components/AIChatWidget";
import CommandPalette from "./components/CommandPalette";
import PageTransition from "./components/PageTransition";
import api from "./api/axiosClient";
import "./App.css";

const Landing        = lazy(() => import("./pages/Landing"));
const AuthPage       = lazy(() => import("./pages/AuthPage"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Dashboard      = lazy(() => import("./pages/Dashboard"));
const Portfolio      = lazy(() => import("./pages/Portfolio"));
const BuyStocks      = lazy(() => import("./pages/BuyStocks"));
const StockDetails   = lazy(() => import("./pages/StockDetails"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const TransactionHistory = lazy(() => import("./pages/TransactionHistory"));
const Watchlist      = lazy(() => import("./pages/Watchlist"));
const Orders         = lazy(() => import("./pages/Orders"));
const Leaderboard    = lazy(() => import("./pages/Leaderboard"));
const Profile        = lazy(() => import("./pages/Profile"));
const IntradayTrading = lazy(() => import("./pages/IntradayTrading"));
const MutualFunds    = lazy(() => import("./pages/MutualFunds"));
const IPOs           = lazy(() => import("./pages/IPOs"));
const LearningHub    = lazy(() => import("./pages/LearningHub"));

const HIDE_NAV = ["/", "/auth", "/login", "/signup", "/forgot-password"];

// Inner shell that uses location for AnimatePresence key
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public */}
        <Route path="/"              element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/auth"          element={<PageTransition><AuthPage /></PageTransition>} />
        <Route path="/login"         element={<Navigate to="/auth?tab=login"  replace />} />
        <Route path="/signup"        element={<Navigate to="/auth?tab=signup" replace />} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />

        {/* Protected Group under AppLayout */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/dashboard"   element={<PageTransition><Dashboard /></PageTransition>} />
          <Route path="/portfolio"   element={<PageTransition><Portfolio /></PageTransition>} />
          <Route path="/buy-stocks"  element={<PageTransition><BuyStocks /></PageTransition>} />
          <Route path="/stock/:ticker" element={<PageTransition><StockDetails /></PageTransition>} />
          <Route path="/transactions" element={<PageTransition><TransactionHistory /></PageTransition>} />
          <Route path="/watchlist"   element={<PageTransition><Watchlist /></PageTransition>} />
          <Route path="/orders"      element={<PageTransition><Orders /></PageTransition>} />
          <Route path="/leaderboard" element={<PageTransition><Leaderboard /></PageTransition>} />
          <Route path="/profile"     element={<PageTransition><Profile /></PageTransition>} />
          <Route path="/intraday-trading" element={<PageTransition><IntradayTrading /></PageTransition>} />
          <Route path="/mutual-funds"  element={<PageTransition><MutualFunds /></PageTransition>} />
          <Route path="/ipos"          element={<PageTransition><IPOs /></PageTransition>} />
          <Route path="/learning-hub"  element={<PageTransition><LearningHub /></PageTransition>} />
          <Route path="/admin"       element={<ProtectedRoute adminOnly><PageTransition><AdminDashboard /></PageTransition></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

/* ── Market Closed Banner ──────────────────────────────────────────────── */
function MarketClosedBanner() {
  const { marketOpen, marketMessage } = useSocket();
  if (marketOpen) return null;
  return (
    <div style={{
      position: "sticky", top: 56, zIndex: 99,
      background: "linear-gradient(90deg, rgba(255,179,0,0.12), rgba(255,83,112,0.08))",
      borderBottom: "1px solid rgba(255,179,0,0.25)",
      padding: "0.35rem 1.5rem",
      display: "flex", alignItems: "center", gap: "0.6rem",
      fontSize: "0.75rem", color: "#FFB300", fontWeight: 500,
    }}>
      <span style={{ fontSize: "0.9rem" }}>🔒</span>
      <span><strong>Market Closed</strong> — {marketMessage} Trading and price updates are paused until market opens.</span>
    </div>
  );
}

function AppShell() {
  const { user } = useAuth();
  const [showPalette, setShowPalette] = useState(false);
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    if (user) {
      api.get("/stocks").then((res) => setStocks(res.data)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowPalette((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleOpen = () => setShowPalette(true);
    window.addEventListener("openPalette", handleOpen);
    return () => window.removeEventListener("openPalette", handleOpen);
  }, []);

  return (
    <>
      <Suspense fallback={<div className="spinner-wrap"><div className="spinner" /></div>}>
        {user && <MarketClosedBanner />}
        <AnimatedRoutes />
      </Suspense>

      {user && <AIChatWidget />}
      {showPalette && <CommandPalette stocks={stocks} onClose={() => setShowPalette(false)} />}
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <SocketProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </SocketProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
