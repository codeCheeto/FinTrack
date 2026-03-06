import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Layout({ children }) {
  const { logout, displayName } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/dashboard", icon: "▦", label: "Dashboard" },
    { to: "/portfolio", icon: "◈", label: "Portfolio" },
    { to: "/markets", icon: "◆", label: "Markets" },
    { to: "/chat", icon: "■", label: "AI Assistant" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --purple: #7c3aed;
          --purple-light: #a78bfa;
          --pink: #db2777;
          --bg: #0c0c0f;
          --surface: rgba(18,18,26,.92);
          --border: rgba(255,255,255,0.07);
          --text: #e2e2e8;
          --muted: #6b6b80;
          --muted2: #3a3a52;
        }

        html, body, #root { height: 100%; background: var(--bg); }

        .layout-ambient {
          position: fixed; inset: 0;
          pointer-events: none; z-index: 0; overflow: hidden;
        }
        .layout-blob {
          position: absolute; border-radius: 50%;
          filter: blur(130px);
          animation: lbDrift 14s ease-in-out infinite alternate;
        }
        .lb1 { width:520px;height:520px;background:radial-gradient(circle,rgba(124,58,237,.12) 0%,transparent 70%);top:-120px;left:-80px; }
        .lb2 { width:400px;height:400px;background:radial-gradient(circle,rgba(219,39,119,.08) 0%,transparent 70%);bottom:-80px;right:-60px;animation-delay:-6s; }
        @keyframes lbDrift {
          0%   { transform:translate(0,0) scale(1); }
          100% { transform:translate(30px,20px) scale(1.05); }
        }
        .layout-ambient::after {
          content:''; position:absolute; inset:0;
          background-image:
            linear-gradient(rgba(255,255,255,.016) 1px,transparent 1px),
            linear-gradient(90deg,rgba(255,255,255,.016) 1px,transparent 1px);
          background-size:48px 48px;
        }

        .layout-shell {
          display: flex; height: 100vh;
          position: relative; z-index: 1; overflow: hidden;
        }

        /* ── Sidebar ── */
        .sidebar {
          width: 230px; height: 100vh;
          display: flex; flex-direction: column;
          background: rgba(10,10,14,.96);
          border-right: 1px solid var(--border);
          backdrop-filter: blur(24px);
          flex-shrink: 0; position: relative; z-index: 20;
        }

        .sb-brand {
          display: flex; align-items: center; gap: 11px;
          padding: 26px 22px 24px;
          border-bottom: 1px solid var(--border);
          text-decoration: none; flex-shrink: 0;
        }
        .sb-brand-icon {
          width: 34px; height: 34px; border-radius: 10px;
          background: linear-gradient(135deg, var(--purple), var(--pink));
          display: flex; align-items: center; justify-content: center;
          font-size: 15px; color: #fff; flex-shrink: 0;
          box-shadow: 0 4px 16px rgba(124,58,237,.3);
        }
        .sb-brand-name {
          font-family: 'Bold', serif;
          font-size: 21px; font-weight: 500;
          color: var(--text); letter-spacing: .01em;
        }

        .sb-nav-section { padding: 16px 12px 0; flex-shrink: 0; }
        .sb-section-label {
          font-size: 10px; font-weight: 500;
          letter-spacing: .11em; text-transform: uppercase;
          color: var(--muted2); padding: 0 10px; margin-bottom: 6px;
          display: block;
        }
        .sb-nav-list { list-style: none; }
        .sb-nav-list li { margin-bottom: 2px; }

        .sb-nav-link {
          display: flex; align-items: center; gap: 11px;
          padding: 9px 10px; border-radius: 9px;
          font-size: 13.5px; font-weight: 400; color: var(--muted);
          text-decoration: none;
          transition: background .15s, color .15s, border-color .15s;
          border: 1px solid transparent;
        }
        .sb-nav-link:hover { background: rgba(255,255,255,.04); color: var(--text); }
        .sb-nav-link.active {
          background: rgba(124,58,237,.14);
          color: var(--purple-light);
          border-color: rgba(124,58,237,.22);
        }
        .sb-nav-icon { font-size: 14px; width: 18px; text-align: center; flex-shrink: 0; opacity: .85; }

        /* ── Footer ── */
        .sb-footer {
          margin-top: auto;
          padding: 14px 12px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .sb-user-card {
          display: flex; align-items: center; gap: 10px;
          padding: 10px;
          background: rgba(255,255,255,.03);
          border: 1px solid var(--border);
          border-radius: 10px;
          margin-bottom: 8px;
        }
        .sb-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: linear-gradient(135deg, var(--purple), var(--pink));
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 500; color: #fff; flex-shrink: 0;
        }
        .sb-uname { font-size: 13px; color: var(--text); font-weight: 400; line-height: 1.2; }
        .sb-urole { font-size: 11px; color: var(--muted); font-weight: 300; }

        .sb-logout-btn {
          width: 100%;
          display: flex; align-items: center; gap: 10px;
          padding: 9px 10px; border-radius: 9px;
          font-size: 13px; font-weight: 400; color: var(--muted);
          font-family: 'Bold', sans-serif;
          background: none; border: 1px solid transparent;
          cursor: pointer;
          transition: background .15s, color .15s, border-color .15s;
        }
        .sb-logout-btn:hover {
          background: rgba(248,113,113,.08);
          color: #f87171;
          border-color: rgba(248,113,113,.15);
        }
        .sb-logout-icon { font-size: 14px; width: 18px; text-align: center; }

        /* ── Main ── */
        .layout-main {
          flex: 1; overflow-y: auto; min-width: 0;
          display: flex; flex-direction: column;
        }
        .layout-main::-webkit-scrollbar { width: 4px; }
        .layout-main::-webkit-scrollbar-track { background: transparent; }
        .layout-main::-webkit-scrollbar-thumb { background: rgba(255,255,255,.07); border-radius: 100px; }

        .layout-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 40px;
          background: rgba(10,10,14,.7);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0; position: sticky; top: 0; z-index: 10;
        }
        .topbar-breadcrumb {
          display: flex; align-items: center; gap: 8px;
          font-size: 12.5px; color: var(--muted); font-weight: 300;
        }
        .topbar-sep { opacity: .3; font-size: 10px; }
        .topbar-current { color: var(--text); font-weight: 400; }
        .topbar-right { display: flex; align-items: center; gap: 12px; }
        .topbar-date {
          font-size: 11.5px; color: var(--muted2);
          background: rgba(255,255,255,.04);
          border: 1px solid var(--border);
          border-radius: 8px; padding: 6px 12px; font-weight: 300;
        }

        .layout-page { flex: 1; }
      `}</style>

      <div className="layout-ambient">
        <div className="layout-blob lb1" />
        <div className="layout-blob lb2" />
      </div>

      <div className="layout-shell">
        {/* ── Sidebar ── */}
        <aside className="sidebar">
          <NavLink to="/dashboard" className="sb-brand">
            <div className="sb-brand-icon">✦</div>
            <span className="sb-brand-name">FinTrack</span>
          </NavLink>

          <div className="sb-nav-section">
            <span className="sb-section-label">Main</span>
            <ul className="sb-nav-list">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => `sb-nav-link${isActive ? " active" : ""}`}
                  >
                    <span className="sb-nav-icon">{item.icon}</span>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="sb-footer">
            <div className="sb-user-card">
              <div className="sb-avatar">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="sb-uname">{displayName}</div>
                <div className="sb-urole">Investor</div>
              </div>
            </div>
            <button className="sb-logout-btn" onClick={handleLogout}>
              <span className="sb-logout-icon">→</span>
              Sign out
            </button>
          </div>
        </aside>

        {/* ── Main area ── */}
        <div className="layout-main">
          <div className="layout-topbar">
            <div className="topbar-breadcrumb">
              <span>FinTrack</span>
              <span className="topbar-sep">›</span>
              <span className="topbar-current">
                {navItems.find((n) => location.pathname.startsWith(n.to))?.label ?? "Home"}
              </span>
            </div>
            <div className="topbar-right">
              <span className="topbar-date">
                {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
          </div>

          <div className="layout-page">{children}</div>
        </div>
      </div>
    </>
  );
}
