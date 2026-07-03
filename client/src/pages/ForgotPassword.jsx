import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState(1); // 1 = request, 2 = reset
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetDone, setResetDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      if (data.token) {
        setToken(data.token);
        setStep(2);
        showToast("Reset token generated — copy it below.", "success");
      } else {
        // Email not found (anti-enumeration)
        showToast(data.message, "info");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Request failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/reset-password", { token, newPassword });
      showToast(data.message, "success");
      setResetDone(true);
    } catch (err) {
      showToast(err.response?.data?.message || "Reset failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {resetDone ? (
        <div className="auth-card">
          <div className="auth-success-icon">✓</div>
          <h2>Password Reset!</h2>
          <p className="muted">Your password has been updated successfully.</p>
          <Link to="/login" className="btn-primary btn-block">Back to Login</Link>
        </div>
      ) : step === 1 ? (
        <form className="auth-card" onSubmit={handleRequestToken}>
          <h2>Forgot Password</h2>
          <p className="muted auth-subtitle">Enter your account email to get a reset token.</p>
          <input
            id="forgot-email"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : "Get Reset Token"}
          </button>
          <p><Link to="/login">← Back to Login</Link></p>
        </form>
      ) : (
        <form className="auth-card" onSubmit={handleReset}>
          <h2>Reset Password</h2>

          <div className="token-box">
            <p className="token-label">Your reset token:</p>
            <code className="token-value">{token}</code>
            <button type="button" className="btn-copy" onClick={handleCopy}>
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          <input
            id="reset-token"
            type="text"
            placeholder="Paste token here"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
          <input
            id="reset-new-password"
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            id="reset-confirm-password"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : "Reset Password"}
          </button>
          <p><Link to="/login">← Back to Login</Link></p>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
