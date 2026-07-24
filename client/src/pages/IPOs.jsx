import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, FileText, CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { useAuth } from "../context/useAuth";

const IPOs = () => {
  const [ipos, setIpos] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIpo, setSelectedIpo] = useState(null); // IPO for bid modal

  // Bid form states
  const [bidPrice, setBidPrice] = useState("");
  const [lots, setLots] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const { updateBalance } = useAuth();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: listings } = await api.get("/ipos");
      setIpos(listings);

      const { data: bids } = await api.get("/ipos/bids");
      setMyBids(bids);
    } catch (err) {
      showToast("Failed to load IPO data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenBid = (ipo) => {
    setSelectedIpo(ipo);
    setBidPrice(ipo.max_bid_price.toString()); // default to cut-off price
    setLots(1);
  };

  const handlePlaceBid = async () => {
    const price = Number(bidPrice);
    if (!price || price <= 0) {
      showToast("Enter a valid bid price", "error");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/ipos/${selectedIpo._id}/bid`, {
        bidPrice: price,
        lots,
      });
      updateBalance(data.balance);
      showToast(data.message, "success");
      setSelectedIpo(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Bidding failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTriggerAllotment = async (ipoId) => {
    try {
      const { data } = await api.post(`/ipos/${ipoId}/simulate-allotment`);
      showToast(data.message, "info");
      if (data.details) {
        showToast(
          `Results: ${data.details.allottedCount} bids allotted, ${data.details.refundedCount} bids refunded!`,
          "success"
        );
      }
      // Refresh profile balance by loading portfolio
      api.get("/portfolio").then((r) => updateBalance(r.data.balance)).catch(() => {});
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Simulation failed", "error");
    }
  };

  // Group listings
  const openIpos = ipos.filter(i => i.status === "OPEN");
  const upcomingIpos = ipos.filter(i => i.status === "UPCOMING");
  const closedIpos = ipos.filter(i => i.status === "CLOSED" || i.status === "LISTED");

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🚀 Initial Public Offerings (IPO)</h1>
          <p className="page-subtitle">Bid for upcoming shares before they list on the stock exchange.</p>
        </div>
        <button className="btn-refresh" onClick={fetchData} disabled={loading}>
          <RefreshCw size={14} className={loading ? "spin-icon" : ""} /> Refresh
        </button>
      </div>

      {/* Main Grid: IPOs vs My Applications */}
      <div className="stock-grid" style={{ display: "grid", gridTemplateColumns: "2.2fr 1.2fr", gap: "1.5rem" }}>
        
        {/* Left Column: IPO Listings */}
        <div>
          {/* Section: Open IPOs */}
          <div className="section-header">
            <h2 className="section-title">Open for Bidding</h2>
          </div>
          {loading ? (
            <div className="spinner-wrap" style={{ padding: "2rem" }}><div className="spinner" /></div>
          ) : openIpos.length === 0 ? (
            <p className="muted" style={{ padding: "1rem 0" }}>No IPOs currently open for bidding.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem" }}>
              {openIpos.map((ipo) => (
                <div key={ipo._id} className="mover-card" style={{ padding: "1.25rem", borderLeft: "4px solid var(--accent-green)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: "0 0 0.4rem", fontSize: "1rem", color: "var(--text-primary)" }}>{ipo.company_name}</h3>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.72rem", color: "var(--text-dim)" }}>
                      <span>Price Band: <strong style={{ color: "var(--text-primary)" }}>{ipo.price_range}</strong></span>
                      <span>•</span>
                      <span>Lot Size: <strong style={{ color: "var(--text-primary)" }}>{ipo.lot_size} shares</strong></span>
                      <span>•</span>
                      <span>Issue Size: <strong style={{ color: "var(--text-primary)" }}>₹{ipo.issue_size}</strong></span>
                    </div>
                  </div>
                  <button className="btn-primary" style={{ padding: "0.45rem 1rem", fontSize: "0.8rem" }} onClick={() => handleOpenBid(ipo)}>
                    Apply Now
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Section: Upcoming IPOs */}
          <div className="section-header">
            <h2 className="section-title">Upcoming Listings</h2>
          </div>
          {loading ? null : upcomingIpos.length === 0 ? (
            <p className="muted" style={{ padding: "1rem 0" }}>No upcoming IPOs registered.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem" }}>
              {upcomingIpos.map((ipo) => (
                <div key={ipo._id} className="mover-card" style={{ padding: "1.25rem", borderLeft: "4px solid var(--accent-purple)", opacity: 0.85 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3 style={{ margin: "0 0 0.4rem", fontSize: "0.95rem", color: "var(--text-primary)" }}>{ipo.company_name}</h3>
                    <span className="ticker-badge" style={{ backgroundColor: "rgba(124,127,255,0.12)", color: "var(--accent-purple)", fontSize: "0.68rem" }}>
                      UPCOMING
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "0.25rem" }}>
                    <span>Price Band: <strong style={{ color: "var(--text-primary)" }}>{ipo.price_range}</strong></span>
                    <span>•</span>
                    <span>Lot Size: <strong style={{ color: "var(--text-primary)" }}>{ipo.lot_size} shares</strong></span>
                    <span>•</span>
                    <span>Opens: <strong style={{ color: "var(--text-primary)" }}>{new Date(ipo.open_date).toLocaleDateString()}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Section: Closed / Listed IPOs */}
          <div className="section-header">
            <h2 className="section-title">Closed / Listed</h2>
          </div>
          {loading ? null : closedIpos.length === 0 ? (
            <p className="muted">No closed IPOs.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {closedIpos.map((ipo) => {
                const hasApplied = myBids.some(b => b.ipo_id?._id === ipo._id && b.status === "APPLIED");
                return (
                  <div key={ipo._id} className="mover-card" style={{ padding: "1.25rem", borderLeft: "4px solid var(--border-bright)", display: "flex", justifyContent: "space-between", alignItems: "center", opacity: 0.8 }}>
                    <div>
                      <h3 style={{ margin: "0 0 0.4rem", fontSize: "0.95rem", color: "var(--text-primary)" }}>{ipo.company_name}</h3>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.72rem", color: "var(--text-dim)" }}>
                        <span>Listing Date: <strong>{new Date(ipo.listing_date).toLocaleDateString()}</strong></span>
                        <span>•</span>
                        <span>Ticker: <strong>{ipo.ticker}</strong></span>
                      </div>
                    </div>
                    {hasApplied && ipo.status !== "LISTED" && (
                      <button
                        className="btn-sell"
                        style={{ padding: "0.35rem 0.85rem", fontSize: "0.75rem", fontWeight: 600 }}
                        onClick={() => handleTriggerAllotment(ipo._id)}
                      >
                        ⚡ Simulate Allotment
                      </button>
                    )}
                    {ipo.status === "LISTED" && (
                      <span className="ticker-badge" style={{ backgroundColor: "rgba(0, 230, 118, 0.12)", color: "var(--accent-green)", fontSize: "0.68rem" }}>
                        LISTED ON NSE
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Applications Tracker */}
        <div>
          <div className="section-header">
            <h2 className="section-title">My Applications</h2>
          </div>
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : myBids.length === 0 ? (
            <div className="empty-state" style={{ background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.06)", padding: "2.5rem 1rem", borderRadius: "10px" }}>
              <FileText size={24} style={{ color: "var(--text-dim)", marginBottom: "0.5rem" }} />
              <p style={{ fontSize: "0.78rem" }}>No IPO applications filed yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {myBids.map((bid) => {
                const ipo = bid.ipo_id;
                if (!ipo) return null;
                return (
                  <div key={bid._id} className="trade-panel" style={{ margin: 0, padding: "1rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                      <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-primary)" }}>{ipo.company_name}</span>
                      {bid.status === "APPLIED" && (
                        <span className="ticker-badge" style={{ backgroundColor: "rgba(255, 179, 0, 0.12)", color: "var(--accent-yellow)", fontSize: "0.62rem", display: "flex", alignItems: "center", gap: "0.2rem" }}>
                          <Clock size={10} /> APPLIED
                        </span>
                      )}
                      {bid.status === "ALLOTTED" && (
                        <span className="ticker-badge" style={{ backgroundColor: "rgba(0, 230, 118, 0.12)", color: "var(--accent-green)", fontSize: "0.62rem", display: "flex", alignItems: "center", gap: "0.2rem" }}>
                          <CheckCircle2 size={10} /> ALLOTTED
                        </span>
                      )}
                      {bid.status === "NOT_ALLOTTED" && (
                        <span className="ticker-badge" style={{ backgroundColor: "rgba(255, 83, 112, 0.12)", color: "var(--accent-red)", fontSize: "0.62rem", display: "flex", alignItems: "center", gap: "0.2rem" }}>
                          <XCircle size={10} /> NO ALLOTMENT
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: "0.5rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span>Bidded Price:</span>
                        <strong style={{ color: "var(--text-primary)" }}>₹{bid.bid_price}</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span>Application Size:</span>
                        <strong style={{ color: "var(--text-primary)" }}>{bid.lots} Lots ({bid.lots * ipo.lot_size} shares)</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed rgba(255,255,255,0.05)", paddingTop: "0.3rem", marginTop: "0.2rem" }}>
                        <span>Blocked Capital:</span>
                        <strong style={{ color: bid.status === "NOT_ALLOTTED" ? "var(--text-dim)" : "var(--accent-purple)", textDecoration: bid.status === "NOT_ALLOTTED" ? "line-through" : "none" }}>
                          ₹{bid.total_amount.toLocaleString("en-IN")}
                        </strong>
                      </div>
                    </div>
                    {bid.status === "APPLIED" && ipo.status === "CLOSED" && (
                      <button
                        className="btn-sell"
                        style={{ width: "100%", padding: "0.3rem", fontSize: "0.72rem", marginTop: "0.75rem", borderRadius: "4px" }}
                        onClick={() => handleTriggerAllotment(ipo._id)}
                      >
                        🎯 Draw Allotment Lottery
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bidding Drawer Modal */}
      {selectedIpo && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedIpo(null)}>
          <div className="modal-card" style={{ maxWidth: "420px" }}>
            <div className="modal-header">
              <div>
                <span className="modal-title" style={{ fontSize: "1rem" }}>{selectedIpo.company_name}</span>
                <span className="ticker-badge" style={{ marginLeft: ".5rem" }}>IPO Application</span>
              </div>
              <button className="modal-close" onClick={() => setSelectedIpo(null)}>✕</button>
            </div>

            <div style={{ marginBottom: "1rem", marginTop: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "block", marginBottom: "0.35rem" }}>Bid Price (₹)</label>
              <input
                className="trade-qty-input"
                type="number"
                value={bidPrice}
                onChange={(e) => setBidPrice(e.target.value)}
                style={{ width: "100%", margin: 0 }}
                placeholder={`Band: ₹${selectedIpo.min_bid_price} - ₹${selectedIpo.max_bid_price}`}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-dim)", marginTop: "0.3rem" }}>
                <span>Band: ₹{selectedIpo.min_bid_price} - ₹{selectedIpo.max_bid_price}</span>
                <span style={{ cursor: "pointer", color: "var(--accent-purple)", fontWeight: 600 }} onClick={() => setBidPrice(selectedIpo.max_bid_price.toString())}>
                  Set Cut-off (Max)
                </span>
              </div>
            </div>

            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "block", marginBottom: "0.4rem" }}>Lots to Apply (1 Lot = {selectedIpo.lot_size} shares)</label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    className={`tf-btn ${lots === num ? "active" : ""}`}
                    style={{ flex: 1, padding: "0.35rem", fontSize: "0.8rem" }}
                    onClick={() => setLots(num)}
                  >
                    {num} {num === 1 ? "Lot" : "Lots"}
                  </button>
                ))}
              </div>
            </div>

            <div className="trade-total" style={{ display: "flex", flexDirection: "column", gap: "0.25rem", marginBottom: "1.25rem", borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: "0.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
                <span>Total Shares Bid:</span>
                <strong style={{ color: "var(--text-primary)" }}>{lots * selectedIpo.lot_size} shares</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginTop: "0.2rem" }}>
                <span>Blocked Capital:</span>
                <strong style={{ color: "var(--accent-purple)" }}>₹{(lots * selectedIpo.lot_size * Number(bidPrice || 0)).toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="ai-insight-card" style={{ background: "rgba(255, 179, 0, 0.05)", border: "1px solid rgba(255, 179, 0, 0.15)", padding: "0.75rem", borderRadius: "6px", marginBottom: "1.25rem", display: "flex", gap: "0.4rem", alignItems: "flex-start" }}>
              <AlertCircle size={15} style={{ color: "var(--accent-yellow)", flexShrink: 0, marginTop: "0.1rem" }} />
              <p style={{ margin: 0, fontSize: "0.72rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                Funds will be blocked/locked in your account. If you are not allotted shares, the full amount will be refunded immediately when simulated closing draws.
              </p>
            </div>

            <button className="btn-primary" style={{ width: "100%", padding: "0.6rem" }} onClick={handlePlaceBid} disabled={submitting}>
              {submitting ? "Applying..." : "Submit IPO Bid Application"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default IPOs;
