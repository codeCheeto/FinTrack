import { useContext, useMemo, useState } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Dashboard() {
  const { userHoldings } = useContext(AuthContext);
  const holdings = userHoldings;
  const [period, setPeriod] = useState("1M");

  // ── Derived KPI values from real holdings ──────────────────────────────────
  const totalCurrent = useMemo(() => holdings.reduce((s, h) => s + (h.currentValue || h.buyPrice * h.shares), 0), [holdings]);
  const totalInvested = useMemo(() => holdings.reduce((s, h) => s + (h.investedValue || h.buyPrice * h.shares), 0), [holdings]);
  const totalPnL = totalCurrent - totalInvested;
  const pnlPct = totalInvested > 0 ? ((totalPnL / totalInvested) * 100).toFixed(2) : "0.00";

  // Today's gain: assume ~0.5% of current value as demo (no intraday data)
  const todaysGain = totalCurrent > 0 ? Math.round(totalCurrent * 0.005) : 0;
  const todaysPct = totalCurrent > 0 ? "0.50" : "0.00";

  // Asset allocation by sector for donut + bars
  const sectorMap = useMemo(() => {
    const m = {};
    holdings.forEach(h => {
      const sec = h.sector || "Unknown";
      m[sec] = (m[sec] || 0) + (h.currentValue || h.buyPrice * h.shares);
    });
    return m;
  }, [holdings]);
  const sectorEntries = Object.entries(sectorMap).sort((a, b) => b[1] - a[1]);
  const COLORS = ["#7c3aed", "#a78bfa", "#db2777", "#c084fc", "#6d28d9", "#9333ea"];

  // Sparkline (static curve, reflects portfolio growth direction)
  const sparkPoints = holdings.length > 0 ? [40, 48, 44, 56, 52, 66, 62, 74, 70, 84, 78, 92] : [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50];
  const w = 500, h = 120;
  const pts = sparkPoints.map((v, i) => {
    const x = (i / (sparkPoints.length - 1)) * w;
    const y = h - (v / 100) * h;
    return `${x},${y}`;
  });
  const linePath = `M ${pts.join(" L ")}`;
  const fillPath = `${linePath} L ${w},${h} L 0,${h} Z`;

  const fmt = (n) => n > 0 ? `₹${Math.round(n).toLocaleString("en-IN")}` : "₹0";

  return (
    <>
      <style>{`
.db-root {
          min-height: 100vh;
          background: var(--bg);
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          overflow-x: hidden;
        }

        .ambient {
          position: fixed; inset: 0;
          pointer-events: none; z-index: 0; overflow: hidden;
        }
        .blob {
          position: absolute; border-radius: 50%;
          filter: blur(130px);
          animation: drift 14s ease-in-out infinite alternate;
        }
        .b1 { width:500px;height:500px; background:radial-gradient(circle,rgba(124,58,237,.13) 0%,transparent 70%); top:-100px;left:-100px; }
        .b2 { width:400px;height:400px; background:radial-gradient(circle,rgba(219,39,119,.09) 0%,transparent 70%); bottom:-80px;right:-80px; animation-delay:-5s; }
        @keyframes drift {
          0%   { transform:translate(0,0) scale(1); }
          100% { transform:translate(30px,20px) scale(1.05); }
        }
        .ambient::after {
          content:'';position:absolute;inset:0;
          background-image:
            linear-gradient(rgba(255,255,255,.016) 1px,transparent 1px),
            linear-gradient(90deg,rgba(255,255,255,.016) 1px,transparent 1px);
          background-size:48px 48px;
        }

        .page-header {
          display: flex; align-items: flex-start;
          justify-content: space-between; margin-bottom: 36px;
        }
        .page-eyebrow {
          font-size: 10.5px; letter-spacing:.12em;
          text-transform: uppercase; color: var(--purple-light);
          font-weight: 500; margin-bottom: 8px;
        }
        .page-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 36px; font-weight: 300;
          letter-spacing: -0.02em; color: #f0f0f5; line-height: 1;
        }
        .page-sub { font-size: 13px; color: var(--muted); font-weight: 300; margin-top: 6px; }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        @media(max-width:900px){ .kpi-grid { grid-template-columns:1fr 1fr; } }

        .kpi-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 24px 26px;
          position: relative;
          overflow: hidden;
          transition: border-color .2s, transform .2s;
        }
        .kpi-card:hover { border-color: rgba(124,58,237,.25); transform: translateY(-2px); }
        .kpi-card::before {
          content: '';
          position: absolute; top:0; left:15%; right:15%; height:1px;
          background: linear-gradient(90deg, transparent, rgba(124,58,237,.4), transparent);
        }
        .kpi-label {
          font-size: 11px; letter-spacing:.09em; text-transform:uppercase;
          color: var(--muted); font-weight: 500; margin-bottom: 14px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .kpi-icon { font-size: 13px; opacity:.6; }
        .kpi-val {
          font-family: 'Cormorant Garamond', serif;
          font-size: 34px; font-weight: 400;
          color: var(--text); line-height: 1; margin-bottom: 10px;
          letter-spacing: -0.02em;
        }
        .kpi-badge {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 11.5px; font-weight: 500;
          padding: 3px 9px; border-radius: 100px;
        }
        .kpi-badge.up { background: rgba(52,211,153,.1); color: var(--green); border: 1px solid rgba(52,211,153,.2); }
        .kpi-badge.down { background: rgba(248,113,113,.1); color: var(--red); border: 1px solid rgba(248,113,113,.2); }
        .kpi-sparkline {
          position: absolute;
          bottom: 0; right: 0;
          width: 80px; height: 40px;
          opacity: .25;
        }

        .two-col {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }
        @media(max-width:960px){ .two-col { grid-template-columns:1fr; } }

        .panel {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          overflow: hidden;
        }
        .panel-header {
          padding: 18px 24px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .panel-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 18px; font-weight: 500;
          color: var(--text); letter-spacing:.01em;
        }
        .panel-badge {
          font-size: 10px; padding: 3px 9px;
          border-radius: 100px;
          background: rgba(124,58,237,.12);
          border: 1px solid rgba(124,58,237,.2);
          color: var(--purple-light);
          letter-spacing: .06em; text-transform: uppercase;
        }
        .panel-body { padding: 24px; }

        .chart-wrap { padding: 0; }
        .chart-top {
          display: flex; align-items: center;
          justify-content: space-between;
          padding: 16px 24px 0;
        }
        .chart-val {
          font-family: 'Cormorant Garamond', serif;
          font-size: 28px; font-weight: 400; color: var(--text);
        }
        .chart-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }
        .chart-tabs { display: flex; gap: 4px; }
        .chart-tab {
          font-size: 11px; padding: 5px 10px;
          border-radius: 7px; border: 1px solid var(--border);
          background: transparent; color: var(--muted);
          cursor: pointer; transition: all .15s;
          font-family: 'DM Sans', sans-serif;
        }
        .chart-tab.active {
          background: rgba(124,58,237,.15);
          border-color: rgba(124,58,237,.25);
          color: var(--purple-light);
        }
        .chart-svg-wrap { padding: 12px 0 0; }
        .chart-svg { width:100%; display:block; }
        .chart-x-axis {
          display: flex; justify-content: space-between;
          padding: 8px 24px 16px;
          font-size: 10px; color: var(--muted2);
        }

        .alloc-item { margin-bottom: 18px; }
        .alloc-item:last-child { margin-bottom: 0; }
        .alloc-row {
          display: flex; justify-content: space-between;
          align-items: center; margin-bottom: 8px;
        }
        .alloc-name { font-size: 13px; color: var(--muted); font-weight: 300; }
        .alloc-pct {
          font-family: 'Cormorant Garamond', serif;
          font-size: 18px; font-weight: 400; color: var(--text);
        }
        .alloc-track {
          height: 3px; background: rgba(255,255,255,.06);
          border-radius: 100px; overflow: hidden;
        }
        .alloc-fill {
          height: 100%; border-radius: 100px;
          transition: width 1s cubic-bezier(.16,1,.3,1);
        }

        .empty-panel { text-align:center;padding:40px 24px;color:var(--muted);font-size:14px;font-weight:300; }
      `}</style>

      <div className="db-root">
        <div className="ambient">
          <div className="blob b1" />
          <div className="blob b2" />
        </div>

        {/* Header */}
        <div className="page-header">
          <div>
            <div className="page-eyebrow">Portfolio Intelligence</div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-sub">Track your investment portfolio performance</p>
          </div>
        </div>

        {/* KPI cards */}
        <div className="kpi-grid">
          {[
            { label: "Portfolio Value", icon: "■", val: fmt(totalCurrent), change: Math.abs(parseFloat(pnlPct)), up: parseFloat(pnlPct) >= 0 },
            { label: "Today's Gain", icon: "▲", val: fmt(todaysGain), change: parseFloat(todaysPct), up: true },
            { label: "Total Profit", icon: "◆", val: (totalPnL >= 0 ? "+" : "-") + fmt(Math.abs(totalPnL)), change: Math.abs(parseFloat(pnlPct)), up: totalPnL >= 0 },
          ].map((k, i) => (
            <div key={i} className="kpi-card">
              <div className="kpi-label">
                {k.label}
                <span className="kpi-icon">{k.icon}</span>
              </div>
              <div className="kpi-val">{k.val}</div>
              <span className={`kpi-badge ${k.up ? "up" : "down"}`}>
                {k.up ? "↑" : "↓"} {k.change}%
              </span>
              <svg className="kpi-sparkline" viewBox="0 0 80 40" preserveAspectRatio="none">
                <polyline
                  points="0,30 10,25 20,28 30,18 40,20 50,12 60,14 70,8 80,6"
                  fill="none"
                  stroke={k.up ? "#7c3aed" : "#f87171"}
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* Chart + Allocation */}
        <div className="two-col">
          {/* Performance chart */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Portfolio Performance</span>
              <div className="chart-tabs">
                {["1W", "1M", "3M", "1Y"].map((t, i) => (
                  <button
                    key={i}
                    className={`chart-tab${period === t ? " active" : ""}`}
                    onClick={() => setPeriod(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="chart-wrap">
              <div className="chart-top">
                <div>
                  <div className="chart-val">{fmt(totalCurrent)}</div>
                  <div className="chart-sub">
                    {totalPnL >= 0 ? "+" : ""}{fmt(Math.abs(totalPnL))} ({pnlPct}%) overall
                  </div>
                </div>
              </div>
              <div className="chart-svg-wrap">
                <svg className="chart-svg" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ height: 140 }}>
                  <defs>
                    <linearGradient id="fillGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={fillPath} fill="url(#fillGrad)" />
                  <path d={linePath} fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={w} cy={sparkPoints[sparkPoints.length - 1] / 100 * (-h) + h} r="4" fill="#a78bfa" />
                  <circle cx={w} cy={sparkPoints[sparkPoints.length - 1] / 100 * (-h) + h} r="8" fill="#a78bfa" opacity=".15" />
                </svg>
              </div>
              <div className="chart-x-axis">
                {["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map(m => <span key={m}>{m}</span>)}
              </div>
            </div>
          </div>

          {/* Asset Allocation */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Asset Allocation</span>
              <span className="panel-badge">Live</span>
            </div>
            <div className="panel-body">
              {holdings.length === 0 ? (
                <div className="empty-panel">Add stocks in Portfolio tab to see asset allocation</div>
              ) : (
                <>
                  {/* Donut */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
                    <svg viewBox="0 0 100 100" width="130" height="130">
                      <defs>
                        <filter id="shadow2">
                          <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#7c3aed" floodOpacity="0.4" />
                        </filter>
                      </defs>
                      <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="12" />
                      {(() => {
                        let offset = 2 * Math.PI * 38 * 0.25;
                        return sectorEntries.map(([name, val], i) => {
                          const pct = totalCurrent > 0 ? val / totalCurrent : 0;
                          const arc = 2 * Math.PI * 38 * pct;
                          const el = (
                            <circle key={i} cx="50" cy="50" r="38" fill="none"
                              stroke={COLORS[i % COLORS.length]} strokeWidth="12"
                              strokeDasharray={`${arc} ${2 * Math.PI * 38}`}
                              strokeDashoffset={offset}
                              strokeLinecap="round"
                              filter={i === 0 ? "url(#shadow2)" : undefined}
                            />
                          );
                          offset -= arc;
                          return el;
                        });
                      })()}
                      <text x="50" y="46" textAnchor="middle" fill="#e2e2e8" fontSize="11" fontFamily="Cormorant Garamond" fontWeight="400">
                        {fmt(totalCurrent)}
                      </text>
                      <text x="50" y="58" textAnchor="middle" fill="#6b6b80" fontSize="7" fontFamily="DM Sans">Total</text>
                    </svg>
                  </div>
                  {sectorEntries.map(([name, val], i) => {
                    const pct = totalCurrent > 0 ? Math.round((val / totalCurrent) * 100) : 0;
                    return (
                      <div key={i} className="alloc-item">
                        <div className="alloc-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                            <span className="alloc-name">{name}</span>
                          </div>
                          <span className="alloc-pct">{pct}%</span>
                        </div>
                        <div className="alloc-track">
                          <div className="alloc-fill" style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
