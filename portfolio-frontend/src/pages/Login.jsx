import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const { login, authError } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);
  const [localError, setLocalError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLocalError("");
    try {
      const success = await login(email, password);
      if (success) {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login failed:", error);
      setLocalError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=DM+Sans:wght@300;400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0c0c0f;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }

        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          pointer-events: none;
          animation: drift 12s ease-in-out infinite alternate;
        }
        .blob-1 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%);
          top: -100px; left: -100px;
          animation-delay: 0s;
        }
        .blob-2 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%);
          bottom: -80px; right: -80px;
          animation-delay: -4s;
        }
        .blob-3 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%);
          top: 40%; left: 60%;
          animation-delay: -8s;
        }

        @keyframes drift {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, 20px) scale(1.05); }
        }

        .login-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        .card {
          position: relative;
          z-index: 10;
          width: 420px;
          background: rgba(18, 18, 24, 0.85);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          padding: 52px 48px;
          backdrop-filter: blur(24px);
          box-shadow:
            0 0 0 1px rgba(139,92,246,0.08),
            0 32px 64px rgba(0,0,0,0.6),
            inset 0 1px 0 rgba(255,255,255,0.06);
          animation: cardIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0; left: 20%; right: 20%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(139,92,246,0.6), transparent);
          border-radius: 1px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 36px;
        }
        .brand-icon {
          width: 34px; height: 34px;
          border-radius: 9px;
          background: linear-gradient(135deg, #7c3aed, #db2777);
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
        }
        .brand-name {
          font-family: 'Cormorant Garamond', serif;
          font-weight: 500;
          font-size: 20px;
          color: #e2e2e8;
          letter-spacing: 0.01em;
        }

        .heading {
          font-family: 'Cormorant Garamond', serif;
          font-weight: 300;
          font-size: 36px;
          color: #f0f0f5;
          letter-spacing: -0.02em;
          line-height: 1.1;
          margin-bottom: 8px;
        }
        .subheading {
          font-size: 13.5px;
          color: #6b6b80;
          font-weight: 300;
          margin-bottom: 36px;
          letter-spacing: 0.01em;
        }

        .form-group { margin-bottom: 18px; }
        label {
          display: block;
          font-size: 11.5px;
          font-weight: 500;
          color: #9090a8;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .input-wrap { position: relative; }
        .input-wrap svg {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #4a4a62;
          transition: color 0.2s;
          pointer-events: none;
        }
        .input-wrap.active svg { color: #8b5cf6; }
        input[type="email"],
        input[type="password"] {
          width: 100%;
          padding: 12px 14px 12px 40px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          color: #e2e2e8;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 300;
          outline: none;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
        }
        input::placeholder { color: #3a3a52; }
        input:focus {
          border-color: rgba(139,92,246,0.5);
          background: rgba(139,92,246,0.05);
          box-shadow: 0 0 0 3px rgba(139,92,246,0.10);
        }

        .forgot {
          display: block;
          text-align: right;
          font-size: 12px;
          color: #5a5a75;
          text-decoration: none;
          margin-top: 8px;
          transition: color 0.2s;
        }
        .forgot:hover { color: #8b5cf6; }

        .btn-login {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #7c3aed 0%, #9333ea 100%);
          border: none;
          border-radius: 10px;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.03em;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 24px rgba(124,58,237,0.35);
          margin-top: 8px;
        }
        .btn-login::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.12), transparent);
          opacity: 0;
          transition: opacity 0.2s;
        }
        .btn-login:hover:not(:disabled)::before { opacity: 1; }
        .btn-login:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 32px rgba(124,58,237,0.45);
        }
        .btn-login:active:not(:disabled) { transform: translateY(0); }
        .btn-login:disabled { opacity: 0.6; cursor: not-allowed; }

        .loader {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          margin-right: 8px;
          vertical-align: middle;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .footer-text {
          text-align: center;
          margin-top: 28px;
          font-size: 13px;
          color: #4a4a62;
          font-weight: 300;
        }
        .footer-text a {
          color: #8b5cf6;
          text-decoration: none;
          font-weight: 400;
          transition: color 0.2s;
        }
        .footer-text a:hover { color: #a78bfa; }

        .error-box {
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.3);
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 13px;
          color: #fca5a5;
          margin-top: 4px;
          margin-bottom: 4px;
        }
      `}</style>

      <div className="login-root">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />

        <div className="card">
          <div className="brand">
            <div className="brand-icon">✦</div>
            <span className="brand-name">FinTrack</span>
          </div>

          <h1 className="heading">Welcome back</h1>
          <p className="subheading">Sign in to continue to your dashboard</p>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <div className={`input-wrap ${focused === 'email' ? 'active' : ''}`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className={`input-wrap ${focused === 'password' ? 'active' : ''}`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <a href="#" className="forgot">Forgot password?</a>
            </div>

            {(authError || localError) && (
              <div className="error-box">{authError || localError}</div>
            )}

            <button type="submit" className="btn-login" disabled={loading}>
              {loading && <span className="loader" />}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="footer-text">
            Don't have an account? <a href="/signup">Create one</a>
          </p>
        </div>
      </div>
    </>
  );
}
