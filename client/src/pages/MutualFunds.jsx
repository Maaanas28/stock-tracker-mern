import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Search, RefreshCw, Calendar, ArrowRight, Play, CheckCircle2 } from "lucide-react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useAuth } from "../context/useAuth";

const MutualFunds = () => {
  const [tab, setTab] = useState("EXPLORE"); // EXPLORE vs PORTFOLIO
  const [funds, setFunds] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL"); // ALL, EQUITY, HYBRID, DEBT
  const [selectedFund, setSelectedFund] = useState(null); // for investment details modal

  // Investment form states
  const [investType, setInvestType] = useState("LUMPSUM"); // LUMPSUM vs SIP
  const [investAmount, setInvestAmount] = useState("");
  const [sipFrequency, setSipFrequency] = useState("MONTHLY");

  // Redemption states
  const [redeemFund, setRedeemFund] = useState(null);
  const [redeemUnits, setRedeemUnits] = useState("");

  const { showToast } = useToast();
  const { updateBalance, user } = useAuth();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: fundList } = await api.get("/mutual-funds");
      setFunds(fundList);

      const { data: port } = await api.get("/mutual-funds/portfolio");
      setPortfolio(port);
    } catch (err) {
      showToast("Failed to load Mutual Funds data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenInvest = async (fund) => {
    try {
      const { data } = await api.get(`/mutual-funds/${fund._id}`);
      setSelectedFund(data);
      setInvestAmount(data.min_lumpsum_amount.toString());
      setInvestType("LUMPSUM");
    } catch {
      showToast("Failed to load fund history", "error");
    }
  };

  const handleInvest = async () => {
    const amt = Number(investAmount);
    if (!amt || amt <= 0) {
      showToast("Enter a valid amount", "error");
      return;
    }
    try {
      const { data } = await api.post(`/mutual-funds/${selectedFund._id}/invest`, {
        amount: amt,
        type: investType,
        frequency: sipFrequency,
      });
      updateBalance(data.balance);
      showToast(data.message, "success");
      setSelectedFund(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Investment failed", "error");
    }
  };

  const handleToggleSip = async (sip) => {
    const newStatus = sip.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    try {
      await api.post(`/mutual-funds/sip/${sip._id}/toggle`, { status: newStatus });
      showToast(`SIP successfully ${newStatus.toLowerCase()}!`, "success");
      fetchData();
    } catch (err) {
      showToast("Failed to update SIP status", "error");
    }
  };

  const handleRedeem = async () => {
    const units = Number(redeemUnits);
    if (!units || units <= 0) {
      showToast("Enter valid units to redeem", "error");
      return;
    }
    try {
      const { data } = await api.post(`/mutual-funds/${redeemFund.fund_id}/redeem`, { units });
      updateBalance(data.balance);
      showToast(`Successfully redeemed ${units} units!`, "success");
      setRedeemFund(null);
      setRedeemUnits("");
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Redemption failed", "error");
    }
  };

  const triggerSips = async () => {
    try {
      const { data } = await api.post("/mutual-funds/trigger-sips");
      showToast(data.message, "info");
      fetchData();
    } catch {
      showToast("SIP simulation failed", "error");
    }
  };

  // Filter funds
  const filteredFunds = funds.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.fund_house.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filter === "ALL" || f.category.toUpperCase() === filter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🏦 Mutual Funds &amp; Wealth</h1>
          <p className="page-subtitle">Start automated SIPs or lumpsum wealth builders with zero lock-in.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="btn-refresh" onClick={fetchData}>
            <RefreshCw size={14} /> Refresh
          </button>
          {portfolio?.sips?.length > 0 && (
            <button
              className="btn-primary"
              style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 1rem", fontSize: "0.85rem" }}
              onClick={triggerSips}
            >
              <Play size={14} /> Trigger SIP Simulator
            </button>
          )}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="order-type-toggle" style={{ display: "flex", gap: "0.5rem", maxWidth: "400px", marginBottom: "1.5rem" }}>
        <button className={`tf-btn ${tab === "EXPLORE" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setTab("EXPLORE")}>
          Explore Funds
        </button>
        <button className={`tf-btn ${tab === "PORTFOLIO" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setTab("PORTFOLIO")}>
          MF Portfolio ({portfolio?.holdings?.length || 0})
        </button>
      </div>

      {tab === "EXPLORE" ? (
        <>
          {/* Filters & Search */}
          <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <div className="nav-search-hint" style={{ width: "300px", padding: "0.4rem 0.75rem", border: "1px solid var(--border-bright)" }}>
              <Search size={14} style={{ color: "var(--text-dim)", marginRight: "0.5rem" }} />
              <input
                type="text"
                placeholder="Search funds or fund houses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: "none", border: "none", color: "var(--text-primary)", outline: "none", width: "100%", fontSize: "0.82rem" }}
              />
            </div>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              {["ALL", "EQUITY", "HYBRID", "DEBT"].map((cat) => (
                <button
                  key={cat}
                  className={`tf-btn ${filter === cat ? "active" : ""}`}
                  style={{ fontSize: "0.75rem", padding: "0.3rem 0.8rem" }}
                  onClick={() => setFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Funds Grid */}
          {loading ? (
            <div className="spinner-wrap" style={{ padding: "4rem" }}><div className="spinner" /></div>
          ) : filteredFunds.length === 0 ? (
            <div className="empty-state">No mutual funds match filters.</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem" }}>
              {filteredFunds.map((fund) => (
                <div key={fund._id} className="mover-card" style={{ cursor: "pointer", borderTop: "2px solid var(--accent-purple)", padding: "1.25rem" }} onClick={() => handleOpenInvest(fund)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                    <span className="ticker-badge" style={{ backgroundColor: "rgba(124,127,255,0.12)", color: "var(--accent-purple)", fontSize: "0.68rem" }}>
                      {fund.category.toUpperCase()}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: fund.risk_level === "Very High" ? "var(--accent-red)" : "var(--accent-green)", fontWeight: 600 }}>
                      ⚠️ {fund.risk_level} Risk
                    </span>
                  </div>
                  <h3 style={{ fontSize: "0.95rem", fontWeight: 700, margin: "0 0 0.75rem", color: "var(--text-primary)", lineHeight: 1.4 }}>{fund.name}</h3>
                  <div style={{ display: "flex", justifyContent: "space-between", margin: "1rem 0 0.5rem", borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: "0.75rem" }}>
                    <div>
                      <div className="mover-name" style={{ fontSize: "0.72rem" }}>NAV</div>
                      <div style={{ fontSize: "0.9rem", fontWeight: 700 }}>₹{fund.nav.toFixed(2)}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="mover-name" style={{ fontSize: "0.72rem" }}>3Y Annualized</div>
                      <div className="positive" style={{ fontSize: "0.9rem", fontWeight: 700 }}>+{fund.returns_3y}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* PORTFOLIO VIEW */
        <>
          {portfolio && (
            <div className="summary-cards" style={{ marginBottom: "2rem" }}>
              <div className="summary-card">
                <div className="summary-card-label">Invested Capital</div>
                <div className="summary-card-value">₹{portfolio.totalInvested.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
              </div>
              <div className="summary-card">
                <div className="summary-card-label">Current Fund Value</div>
                <div className="summary-card-value">₹{portfolio.totalValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
              </div>
              <div className={`summary-card ${portfolio.totalPnl >= 0 ? "positive" : "negative"}`}>
                <div className="summary-card-label">Total MF Return</div>
                <div className="summary-card-value">
                  {portfolio.totalPnl >= 0 ? "+" : ""}₹{portfolio.totalPnl.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          )}

          {/* Holdings Section */}
          <div className="section-header">
            <h2 className="section-title">My Holded Funds</h2>
          </div>
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : !portfolio || portfolio.holdings.length === 0 ? (
            <div className="empty-state" style={{ padding: "3rem 0" }}>
              <div className="empty-state-icon">🏦</div>
              <p className="muted">No mutual fund investments yet. Start growing wealth today!</p>
              <button className="btn-primary" style={{ marginTop: "1rem" }} onClick={() => setTab("EXPLORE")}>Explore Mutual Funds</button>
            </div>
          ) : (
            <div className="table-wrap" style={{ marginBottom: "2.5rem" }}>
              <table>
                <thead>
                  <tr>
                    <th>Fund Name</th>
                    <th>Units Held</th>
                    <th>Average NAV</th>
                    <th>Current NAV</th>
                    <th>Invested Amt.</th>
                    <th>Current Value</th>
                    <th>P&amp;L</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.holdings.map((h) => (
                    <tr key={h._id}>
                      <td><strong>{h.name}</strong></td>
                      <td>{h.units.toFixed(4)}</td>
                      <td>₹{(h.invested / h.units).toFixed(2)}</td>
                      <td>₹{h.nav.toFixed(2)}</td>
                      <td>₹{h.invested.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      <td>₹{h.current_value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      <td className={h.pnl >= 0 ? "positive" : "negative"} style={{ fontWeight: 600 }}>
                        {h.pnl >= 0 ? "+" : ""}₹{h.pnl.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          className="btn-secondary"
                          style={{ padding: "0.3rem 0.8rem", borderRadius: "15px", fontSize: "0.72rem" }}
                          onClick={() => { setRedeemFund(h); setRedeemUnits(h.units.toFixed(4)); }}
                        >
                          Redeem Units
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SIPs Section */}
          <div className="section-header">
            <h2 className="section-title">Active Systematic Investment Plans (SIP)</h2>
          </div>
          {!portfolio || portfolio.sips.length === 0 ? (
            <p className="muted" style={{ padding: "1rem 0" }}>No active SIP plans scheduled.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mutual Fund Name</th>
                    <th>Installment Amount</th>
                    <th>Frequency</th>
                    <th>Next Installment Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.sips.map((sip) => (
                    <tr key={sip._id}>
                      <td><strong>{sip.fund_id?.name || "Fund"}</strong></td>
                      <td>₹{sip.amount.toLocaleString("en-IN")}</td>
                      <td>{sip.frequency}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.78rem" }}>
                          <Calendar size={13} style={{ color: "var(--text-dim)" }} />
                          {new Date(sip.next_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                        </div>
                      </td>
                      <td>
                        <span className="ticker-badge" style={{ backgroundColor: sip.status === "ACTIVE" ? "rgba(0, 230, 118, 0.12)" : "rgba(255, 179, 0, 0.12)", color: sip.status === "ACTIVE" ? "var(--accent-green)" : "var(--accent-yellow)" }}>
                          {sip.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          className="btn-secondary"
                          style={{ padding: "0.3rem 0.8rem", borderRadius: "15px", fontSize: "0.72rem" }}
                          onClick={() => handleToggleSip(sip)}
                        >
                          {sip.status === "ACTIVE" ? "Pause" : "Resume"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Investment Overlay Modal */}
      {selectedFund && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedFund(null)}>
          <div className="modal-card" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <div>
                <span className="modal-title" style={{ fontSize: "1.05rem" }}>{selectedFund.name}</span>
                <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.3rem" }}>
                  <span className="ticker-badge" style={{ backgroundColor: "rgba(124,127,255,0.12)", color: "var(--accent-purple)", fontSize: "0.65rem" }}>
                    {selectedFund.category}
                  </span>
                  <span className="ticker-badge" style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "var(--text-dim)", fontSize: "0.65rem" }}>
                    Exp: {selectedFund.expense_ratio}%
                  </span>
                </div>
              </div>
              <button className="modal-close" onClick={() => setSelectedFund(null)}>✕</button>
            </div>

            {/* NAV Area Chart */}
            <div style={{ margin: "1rem 0" }}>
              <p style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginBottom: "0.25rem" }}>Fund NAV Growth (30D)</p>
              <ResponsiveContainer width="100%" height={150}>
                <AreaChart data={selectedFund.nav_history || []} margin={{ right: 8, left: 0, top: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mfNavGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" })} tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
                  <YAxis domain={["auto", "auto"]} tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} width={38} />
                  <Tooltip
                    contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-bright)", borderRadius: 10, fontSize: ".72rem", color: "var(--text-primary)" }}
                    labelFormatter={(d) => new Date(d).toLocaleDateString()}
                    formatter={(v) => [`₹${v.toFixed(2)}`, "NAV"]}
                  />
                  <Area type="monotone" dataKey="nav" stroke="var(--accent-purple)" fill="url(#mfNavGrad)" strokeWidth={2} isAnimationActive={true} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Type Toggle */}
            <div className="order-type-toggle" style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
              <button className={`tf-btn ${investType === "LUMPSUM" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => { setInvestType("LUMPSUM"); setInvestAmount(selectedFund.min_lumpsum_amount.toString()); }}>
                One-time Lumpsum
              </button>
              <button className={`tf-btn ${investType === "SIP" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => { setInvestType("SIP"); setInvestAmount(selectedFund.min_sip_amount.toString()); }}>
                Start Monthly SIP
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "block", marginBottom: "0.35rem" }}>Investment Amount (₹)</label>
              <input
                className="trade-qty-input"
                type="number"
                placeholder="Enter amount"
                value={investAmount}
                onChange={(e) => setInvestAmount(e.target.value)}
                style={{ width: "100%", margin: 0 }}
              />
              <span style={{ fontSize: "0.7rem", color: "var(--text-dim)", marginTop: "0.25rem", display: "block" }}>
                Min Investment: ₹{investType === "LUMPSUM" ? selectedFund.min_lumpsum_amount : selectedFund.min_sip_amount}
              </span>
            </div>

            <button className="btn-primary" style={{ width: "100%", padding: "0.6rem" }} onClick={handleInvest}>
              {investType === "SIP" ? "🔒 Start SIP & Deduct First Installment" : "💰 Invest Lumpsum"}
            </button>
          </div>
        </div>
      )}

      {/* Redemption Overlay Modal */}
      {redeemFund && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setRedeemFund(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <span className="modal-title" style={{ fontSize: "1.05rem" }}>Redeem Units</span>
                <p className="muted" style={{ fontSize: "0.72rem", marginTop: "0.2rem" }}>{redeemFund.name}</p>
              </div>
              <button className="modal-close" onClick={() => setRedeemFund(null)}>✕</button>
            </div>

            <div style={{ margin: "1rem 0" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "block", marginBottom: "0.35rem" }}>Units to Redeem</label>
              <input
                className="trade-qty-input"
                type="number"
                step="0.0001"
                placeholder="Enter units"
                value={redeemUnits}
                onChange={(e) => setRedeemUnits(e.target.value)}
                style={{ width: "100%", margin: 0 }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-dim)", marginTop: "0.3rem" }}>
                <span>Available Units: <strong>{redeemFund.units.toFixed(4)}</strong></span>
                <span style={{ cursor: "pointer", color: "var(--accent-purple)", fontWeight: 600 }} onClick={() => setRedeemUnits(redeemFund.units.toFixed(4))}>Redeem All</span>
              </div>
            </div>

            <div className="trade-total" style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.25rem" }}>
              <span>Proceeds Refunded:</span>
              <strong style={{ color: "var(--accent-green)" }}>
                ₹{redeemUnits > 0 ? (Number(redeemUnits) * redeemFund.nav).toFixed(2) : "—"}
              </strong>
            </div>

            <button className="btn-sell" style={{ width: "100%", padding: "0.6rem" }} onClick={handleRedeem}>
              Redeem &amp; Credit Wallet
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MutualFunds;
