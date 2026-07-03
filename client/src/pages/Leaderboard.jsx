import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";
import { SkeletonTableRows } from "../components/Skeleton";

const Leaderboard = () => {
  const [leaders, setLeaders] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    api
      .get("/leaderboard")
      .then((res) => setLeaders(res.data))
      .catch((err) => {
        showToast(err.response?.data?.message || "Failed to load leaderboard", "error");
        setLeaders([]);
      });
  }, [showToast]);

  const renderRankBadge = (rank) => {
    if (rank === 1) return <Trophy size={18} style={{ color: "#FFD700" }} />; // Gold
    if (rank === 2) return <Trophy size={18} style={{ color: "#C0C0C0" }} />; // Silver
    if (rank === 3) return <Trophy size={18} style={{ color: "#CD7F32" }} />; // Bronze
    return <span className="leaderboard-rank-num">{rank}</span>;
  };

  return (
    <div className="page">
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Trophy size={32} style={{ color: "var(--accent-purple)" }} />
        <h1 className="page-title" style={{ margin: 0 }}>Trader Leaderboard</h1>
      </div>

      <p className="muted" style={{ marginBottom: "2rem" }}>
        Rankings are based on total wealth (Cash Balance + Value of held stock assets). Updated in real-time.
      </p>

      {leaders === null ? (
        <div className="table-wrap" style={{ maxWidth: 800 }}>
          <SkeletonTableRows rows={8} cols={4} />
        </div>
      ) : leaders.length === 0 ? (
        <p className="muted">No traders on the board yet.</p>
      ) : (
        <div className="table-wrap" style={{ maxWidth: 800 }}>
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th style={{ width: 80, textAlign: "center" }}>Rank</th>
                <th>Trader</th>
                <th style={{ textAlign: "right" }}>Total Assets</th>
                <th style={{ textAlign: "right" }}>Total Return</th>
              </tr>
            </thead>
            <tbody>
              {leaders.map((l) => (
                <tr key={l.rank} className={l.isCurrentUser ? "leaderboard-row-self" : ""}>
                  <td style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                      {renderRankBadge(l.rank)}
                    </div>
                  </td>
                  <td>
                    <strong>{l.name}</strong>
                    {l.isCurrentUser && <span className="user-self-badge">You</span>}
                  </td>
                  <td style={{ textAlign: "right" }}>₹{l.total_value.toFixed(2)}</td>
                  <td style={{ textAlign: "right" }} className={l.percent_gain >= 0 ? "positive" : "negative"}>
                    {l.percent_gain >= 0 ? "+" : ""}{l.percent_gain.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
