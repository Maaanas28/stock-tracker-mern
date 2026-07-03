import { useEffect, useState } from "react";
import { KeyRound, User as UserIcon, Calendar, TrendingUp, TrendingDown, BarChart2, Award } from "lucide-react";
import api from "../api/axiosClient";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";

const Profile = () => {
  const { user: authUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);

  // Change password form state
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    api.get("/auth/me").then((res) => setProfile(res.data)).catch(() => {});

    // Load transaction count + portfolio for P&L
    Promise.all([
      api.get("/transactions"),
      api.get("/portfolio"),
    ]).then(([txRes, portRes]) => {
      const txs = txRes.data || [];
      const port = portRes.data || {};
      const holdings = port.holdings || [];

      const totalInvested = holdings.reduce((s, h) => s + h.avg_price * h.quantity, 0);
      const currentValue = holdings.reduce((s, h) => s + h.current_price * h.quantity, 0);
      const totalPnl = Math.round((currentValue - totalInvested) * 100) / 100;

      // Best performing stock
      const best = holdings.reduce((best, h) => {
        const pct = h.avg_price > 0 ? ((h.current_price - h.avg_price) / h.avg_price) * 100 : 0;
        return pct > (best?.pct ?? -Infinity) ? { ticker: h.ticker, pct } : best;
      }, null);

      setStats({ txCount: txs.length, totalPnl, bestStock: best });
    }).catch(() => {});
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      showToast("Passwords do not match", "error"); return;
    }
    setPwLoading(true);
    try {
      await api.post("/auth/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      showToast("Password changed successfully!", "success");
      setPwForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to change password", "error");
    } finally {
      setPwLoading(false);
    }
  };

  const initials = (authUser?.name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
    : "—";

  const startBalance = 10000;
  const balance = authUser?.balance ?? 0;
  const balanceDiff = Math.round((balance - startBalance) * 100) / 100;

  return (
    <div className="page">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar">{initials}</div>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "0.25rem" }}>{authUser?.name}</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>{authUser?.email}</p>
          {profile?.brokerage_id?.name && (
            <span style={{
              fontSize: "0.72rem",
              background: "rgba(124,127,255,0.12)",
              color: "var(--accent-purple)",
              padding: "0.2rem 0.55rem",
              borderRadius: "20px",
              display: "inline-block",
              marginTop: "0.4rem",
              fontWeight: 600,
            }}>
              {profile.brokerage_id.name}
            </span>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="profile-stats-grid">
        {[
          {
            icon: <Calendar size={16} />,
            label: "Member Since",
            value: memberSince,
            mono: true,
          },
          {
            icon: <BarChart2 size={16} />,
            label: "Total Trades",
            value: stats?.txCount ?? "—",
          },
          {
            icon: stats?.totalPnl >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />,
            label: "Unrealised P&L",
            value: stats ? `${stats.totalPnl >= 0 ? "+" : ""}₹${stats.totalPnl.toFixed(2)}` : "—",
            positive: stats?.totalPnl >= 0,
          },
          {
            icon: <Award size={16} />,
            label: "Best Holding",
            value: stats?.bestStock
              ? `${stats.bestStock.ticker} (${stats.bestStock.pct >= 0 ? "+" : ""}${stats.bestStock.pct.toFixed(1)}%)`
              : "—",
            positive: stats?.bestStock?.pct >= 0,
          },
          {
            icon: balanceDiff >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />,
            label: "Balance Change",
            value: `${balanceDiff >= 0 ? "+" : ""}₹${balanceDiff.toFixed(2)}`,
            positive: balanceDiff >= 0,
          },
          {
            icon: <UserIcon size={16} />,
            label: "Current Balance",
            value: `₹${balance.toFixed(2)}`,
          },
        ].map((s, i) => (
          <div key={i} className="profile-stat-card">
            <div className="profile-stat-label" style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <span style={{ color: "var(--accent-purple)" }}>{s.icon}</span>
              {s.label}
            </div>
            <div
              className="profile-stat-value"
              style={{
                color: s.positive === true
                  ? "var(--accent-green)"
                  : s.positive === false
                  ? "var(--accent-red)"
                  : "var(--text-primary)",
                fontSize: s.mono ? "0.9rem" : undefined,
                fontWeight: s.mono ? 600 : 800,
              }}
            >
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Change Password */}
      <div className="profile-section">
        <h3><KeyRound size={14} style={{ display: "inline", marginRight: "0.4rem", verticalAlign: "middle" }} />Change Password</h3>
        <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 400 }}>
          {[
            { field: "currentPassword", label: "Current Password" },
            { field: "newPassword", label: "New Password" },
            { field: "confirm", label: "Confirm New Password" },
          ].map(({ field, label }) => (
            <div key={field} style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontWeight: 600 }}>{label}</label>
              <input
                type="password"
                value={pwForm[field]}
                onChange={(e) => setPwForm((prev) => ({ ...prev, [field]: e.target.value }))}
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-bright)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--text-primary)",
                  padding: "0.55rem 0.8rem",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
                required
              />
            </div>
          ))}
          <button type="submit" className="btn-primary" style={{ marginTop: "0.25rem", padding: "0.6rem 1.4rem", alignSelf: "flex-start" }} disabled={pwLoading}>
            {pwLoading ? "Saving…" : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
