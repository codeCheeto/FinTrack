import { useState, useContext, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { AuthContext } from "../context/AuthContext";

const API = "http://localhost:5001/api";
const COLORS = ["#7c3aed", "#a78bfa", "#db2777", "#c084fc", "#6d28d9", "#9333ea", "#ec4899", "#8b5cf6"];

export default function Portfolio() {
  const { userHoldings, userEmail, addHolding, removeHolding, refreshHoldings } = useContext(AuthContext);

  const [stocks, setStocks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedStock, setSelectedStock] = useState(null);
  const [shares, setShares] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState("");

  // On mount: load stocks list + refresh holdings
  useEffect(() => {
    fetch(`${API}/stocks`).then(r => r.json()).then(setStocks).catch(() => { });
    if (userEmail) refreshHoldings();
  }, [userEmail]);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const holdings = userHoldings; // already enriched from backend
  const totalInvested = holdings.reduce((s, h) => s + (h.investedValue || h.buyPrice * h.shares), 0);
  const totalCurrent = holdings.reduce((s, h) => s + (h.currentValue || h.buyPrice * h.shares), 0);
  const totalPnL = totalCurrent - totalInvested;
  const avgReturn = totalInvested > 0
    ? ((totalPnL / totalInvested) * 100).toFixed(2)
    : "0.00";
  const bestH = holdings.length
    ? holdings.reduce((a, b) => parseFloat(a.pnlPct || 0) > parseFloat(b.pnlPct || 0) ? a : b)
    : null;

  const allocation = holdings.map((h, i) => ({
    name: h.symbol,
    value: totalCurrent > 0 ? Math.round(((h.currentValue || h.buyPrice * h.shares) / totalCurrent) * 100) : 0,
    amount: h.currentValue || h.buyPrice * h.shares,
  }));

  // Sector data for bar chart
  const sectorMap = {};
  holdings.forEach((h) => {
    const sec = h.sector || "Unknown";
    sectorMap[sec] = (sectorMap[sec] || 0) + (h.currentValue || h.buyPrice * h.shares);
  });
  const sectorData = Object.entries(sectorMap).map(([name, value]) => ({ name, value }));

  const summaryCards = [
    { label: "Total Investments", value: totalCurrent > 0 ? `₹${Math.round(totalCurrent).toLocaleString("en-IN")}` : "₹0", sub: `${avgReturn}% return`, up: parseFloat(avgReturn) >= 0, icon: "■" },
    { label: "Total Holdings", value: holdings.length, sub: `Across ${Object.keys(sectorMap).length} sectors`, up: null, icon: "◈" },
    { label: "Best Performer", value: bestH ? bestH.symbol : "—", sub: bestH ? `+${bestH.pnlPct}%` : "No holdings", up: !!bestH, icon: "▲" },
    { label: "Total P&L", value: totalPnL >= 0 ? `+₹${Math.round(totalPnL).toLocaleString("en-IN")}` : `-₹${Math.round(Math.abs(totalPnL)).toLocaleString("en-IN")}`, sub: "Overall profit/loss", up: totalPnL >= 0, icon: "◆" },
  ];

  // ── Modal handlers ─────────────────────────────────────────────────────────
  const filteredStocks = stocks.filter(s =>
    s.symbol.toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.sector.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectStock = (stock) => {
    setSelectedStock(stock);
    setBuyPrice(stock.price.toString());
    setSearch("");
  };

  const handleAddHolding = async () => {
    if (!selectedStock || !shares || !buyPrice) return;
    setAdding(true);
    await addHolding(selectedStock.symbol, Number(shares), Number(buyPrice));
    setAdding(false);
    setShowModal(false);
    setSelectedStock(null);
    setShares("");
    setBuyPrice("");
  };

  const handleRemove = async (symbol) => {
    setDeleting(symbol);
    await removeHolding(symbol);
    setDeleting("");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --purple: #7c3aed;
          --purple-light: #a78bfa;
          --pink: #db2777;
          --bg: #0c0c0f;
          --surface: rgba(18,18,26,.92);
          --border: rgba(255,255,255,0.07);
          --border2: rgba(255,255,255,0.04);
          --text: #e2e2e8;
          --muted: #6b6b80;
          --muted2: #3a3a52;
          --green: #34d399;
          --red: #f87171;
        }

        .pf-root {
          min-height: 100vh;
          background: var(--bg);
          color: var(--text);
          font-family: 'Bold', sans-serif;
          padding: 40px 44px;
          position: relative;
          overflow-x: hidden;
        }

        .ambient { position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden; }
        .blob { position:absolute;border-radius:50%;filter:blur(130px);animation:drift 14s ease-in-out infinite alternate; }
        .b1 { width:520px;height:520px;background:radial-gradient(circle,rgba(124,58,237,.12) 0%,transparent 70%);top:-120px;left:-80px; }
        .b2 { width:400px;height:400px;background:radial-gradient(circle,rgba(219,39,119,.08) 0%,transparent 70%);bottom:-80px;right:-60px;animation-delay:-6s; }
        @keyframes drift { 0%{transform:translate(0,0) scale(1)} 100%{transform:translate(30px,20px) scale(1.05)} }
        .ambient::after {
          content:'';position:absolute;inset:0;
          background-image:linear-gradient(rgba(255,255,255,.016) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.016) 1px,transparent 1px);
          background-size:48px 48px;
        }

        .pf-content { position:relative;z-index:1;max-width:1200px;margin:0 auto; }

        .pf-header { margin-bottom: 36px; }
        .pf-eyebrow { font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--purple-light);font-weight:500;margin-bottom:10px; }
        .pf-title   { font-family:'Bold',serif;font-size:clamp(36px,4vw,52px);font-weight:300;letter-spacing:-0.02em;color:#f0f0f5;line-height:1.05;margin-bottom:8px; }
        .pf-sub     { font-size:14px;color:var(--muted);font-weight:300;line-height:1.6; }

        .summary-grid { display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px; }
        @media(max-width:900px){.summary-grid{grid-template-columns:1fr 1fr;}}

        .sum-card { background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:24px 22px;position:relative;overflow:hidden;transition:border-color .2s,transform .2s; }
        .sum-card:hover{border-color:rgba(124,58,237,.25);transform:translateY(-2px);}
        .sum-card::before{ content:'';position:absolute;top:0;left:15%;right:15%;height:1px;background:linear-gradient(90deg,transparent,rgba(124,58,237,.35),transparent); }
        .sum-label { font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);font-weight:500;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between; }
        .sum-icon  { font-size:12px;color:var(--purple-light);opacity:.6; }
        .sum-val   { font-family:'Bold',serif;font-size:32px;font-weight:400;color:var(--text);line-height:1;letter-spacing:-0.02em;margin-bottom:10px; }
        .sum-badge { display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:500;padding:3px 9px;border-radius:100px; }
        .sum-badge.up      { background:rgba(52,211,153,.1);color:var(--green);border:1px solid rgba(52,211,153,.2); }
        .sum-badge.down    { background:rgba(248,113,113,.1);color:var(--red);border:1px solid rgba(248,113,113,.2); }
        .sum-badge.neutral { background:rgba(255,255,255,.05);color:var(--muted);border:1px solid var(--border); }

        .charts-row { display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px; }
        @media(max-width:860px){.charts-row{grid-template-columns:1fr;}}

        .panel { background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden; }
        .panel-header { padding:18px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between; }
        .panel-title  { font-family:'Bold',serif;font-size:19px;font-weight:500;color:var(--text);letter-spacing:.01em; }
        .panel-badge  { font-size:10px;padding:3px 9px;border-radius:100px;background:rgba(124,58,237,.12);border:1px solid rgba(124,58,237,.2);color:var(--purple-light);letter-spacing:.06em;text-transform:uppercase; }
        .panel-body   { padding:24px; }

        .pie-legend { display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px; }
        .pie-leg-item { display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--muted);font-weight:300; }
        .pie-leg-dot  { width:8px;height:8px;border-radius:50%;flex-shrink:0; }

        .custom-tooltip { background:rgba(18,18,26,.97);border:1px solid var(--border);border-radius:10px;padding:10px 14px;font-family:'Bold',sans-serif; }
        .tt-label { font-size:11px;color:var(--muted);margin-bottom:4px;letter-spacing:.06em;text-transform:uppercase; }
        .tt-val   { font-family:'Bold',serif;font-size:20px;font-weight:400;color:var(--text); }

        .holdings-table { width:100%;border-collapse:collapse; }
        .holdings-table th { font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted2);font-weight:500;padding:0 20px 14px;text-align:left;border-bottom:1px solid var(--border); }
        .holdings-table td { padding:15px 20px;border-bottom:1px solid var(--border2);font-size:13.5px; }
        .holdings-table tr:last-child td { border-bottom:none; }
        .holdings-table tbody tr { transition:background .15s; }
        .holdings-table tbody tr:hover { background:rgba(255,255,255,.02); }

        .td-symbol-name { font-family:'Bold',serif;font-size:17px;font-weight:500;color:var(--text); }
        .td-sector-tag  { font-size:11px;color:var(--muted);font-weight:300; }
        .td-muted { color:var(--muted);font-weight:300; }
        .td-val   { color:var(--text);font-weight:400; }

        .alloc-bar-wrap { display:flex;align-items:center;gap:10px; }
        .alloc-track { flex:1;height:3px;background:rgba(255,255,255,.06);border-radius:100px;overflow:hidden;max-width:80px; }
        .alloc-fill  { height:100%;border-radius:100px; }
        .alloc-pct   { font-size:12px;color:var(--muted);font-weight:300;width:30px; }

        .badge-change { display:inline-flex;align-items:center;gap:3px;padding:4px 10px;border-radius:100px;font-size:11.5px;font-weight:500; }
        .badge-up   { background:rgba(52,211,153,.1);color:var(--green);border:1px solid rgba(52,211,153,.2); }
        .badge-down { background:rgba(248,113,113,.1);color:var(--red);border:1px solid rgba(248,113,113,.2); }

        /* Add button */
        .btn-add {
          display:inline-flex;align-items:center;gap:6px;
          padding:6px 14px;border-radius:9px;
          background:rgba(124,58,237,.15);
          border:1px solid rgba(124,58,237,.3);
          color:var(--purple-light);
          font-size:13px;font-weight:500;
          cursor:pointer;transition:background .15s,transform .15s;
          font-family:'Bold',sans-serif;
        }
        .btn-add:hover { background:rgba(124,58,237,.25);transform:translateY(-1px); }

        /* Delete button */
        .btn-del {
          display:inline-flex;align-items:center;
          padding:4px 10px;border-radius:7px;
          background:rgba(248,113,113,.08);
          border:1px solid rgba(248,113,113,.2);
          color:var(--red);font-size:12px;
          cursor:pointer;transition:background .15s;
          font-family:'Bold',sans-serif;
        }
        .btn-del:hover { background:rgba(248,113,113,.18); }
        .btn-del:disabled { opacity:0.5;cursor:not-allowed; }

        /* Empty state */
        .empty-state { text-align:center;padding:60px 24px;color:var(--muted); }
        .empty-icon  { font-size:40px;margin-bottom:16px;opacity:.3; }
        .empty-text  { font-size:14px;font-weight:300; }

        /* ── Modal ── */
        .modal-backdrop {
          position:fixed;inset:0;background:rgba(0,0,0,.65);
          display:flex;align-items:center;justify-content:center;
          z-index:1000;backdrop-filter:blur(4px);
          animation:fadeIn .15s ease;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .modal {
          background:rgba(14,14,20,.97);
          border:1px solid rgba(255,255,255,.09);
          border-radius:20px;
          width:560px;max-width:95vw;max-height:80vh;
          display:flex;flex-direction:column;
          box-shadow:0 32px 80px rgba(0,0,0,.7),0 0 0 1px rgba(124,58,237,.1);
          animation:slideUp .2s cubic-bezier(.16,1,.3,1);
          overflow:hidden;
        }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .modal-header {
          padding:20px 24px;border-bottom:1px solid rgba(255,255,255,.07);
          display:flex;align-items:center;justify-content:space-between;flex-shrink:0;
        }
        .modal-title { font-family:'Bold',serif;font-size:22px;font-weight:400;color:var(--text); }
        .modal-close {
          width:30px;height:30px;border-radius:50%;
          background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);
          display:flex;align-items:center;justify-content:center;
          cursor:pointer;color:var(--muted);font-size:16px;
          transition:background .15s;
        }
        .modal-close:hover { background:rgba(255,255,255,.12); }

        .modal-search-wrap { padding:16px 24px;border-bottom:1px solid rgba(255,255,255,.07);flex-shrink:0; }
        .modal-search {
          width:100%;padding:10px 14px;
          background:rgba(255,255,255,.04);
          border:1px solid rgba(255,255,255,.08);
          border-radius:10px;color:var(--text);
          font-family:'Bold',sans-serif;font-size:14px;outline:none;
          transition:border-color .2s;
        }
        .modal-search:focus { border-color:rgba(124,58,237,.4); }
        .modal-search::placeholder { color:var(--muted2); }

        .stock-list { overflow-y:auto;flex:1; }
        .stock-item {
          display:flex;align-items:center;justify-content:space-between;
          padding:12px 24px;cursor:pointer;
          border-bottom:1px solid rgba(255,255,255,.04);
          transition:background .12s;
        }
        .stock-item:last-child { border-bottom:none; }
        .stock-item:hover { background:rgba(124,58,237,.07); }
        .stock-item.selected { background:rgba(124,58,237,.14);border-color:rgba(124,58,237,.2); }
        .stock-sym  { font-family:'Bold',serif;font-size:16px;font-weight:500;color:var(--text); }
        .stock-name { font-size:11.5px;color:var(--muted);margin-top:2px;font-weight:300; }
        .stock-right { text-align:right; }
        .stock-price  { font-size:14px;color:var(--text);font-weight:400; }
        .stock-sector { font-size:11px;color:var(--purple-light);font-weight:300;margin-top:2px; }

        /* Detail form (after selecting) */
        .modal-form { padding:20px 24px;border-top:1px solid rgba(255,255,255,.07);flex-shrink:0; }
        .selected-banner {
          display:flex;align-items:center;justify-content:space-between;
          padding:10px 14px;border-radius:10px;
          background:rgba(124,58,237,.1);border:1px solid rgba(124,58,237,.2);
          margin-bottom:16px;
        }
        .sel-sym  { font-family:'Bold',serif;font-size:17px;font-weight:500;color:var(--text); }
        .sel-name { font-size:11.5px;color:var(--muted);margin-top:2px; }
        .sel-price { font-size:13px;color:var(--purple-light);font-weight:400; }
        .form-row  { display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px; }
        .form-group-modal label { font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:6px;font-weight:500; }
        .form-input {
          width:100%;padding:10px 12px;
          background:rgba(255,255,255,.04);
          border:1px solid rgba(255,255,255,.08);
          border-radius:9px;color:var(--text);
          font-family:'Bold',sans-serif;font-size:14px;outline:none;
          transition:border-color .2s;
        }
        .form-input:focus { border-color:rgba(124,58,237,.4); }
        .btn-confirm {
          width:100%;padding:12px;
          background:linear-gradient(135deg,#7c3aed,#9333ea);
          border:none;border-radius:10px;color:#fff;
          font-family:'Bold',sans-serif;font-size:14px;font-weight:500;
          cursor:pointer;transition:opacity .2s;
          box-shadow:0 4px 20px rgba(124,58,237,.3);
        }
        .btn-confirm:hover:not(:disabled) { opacity:.9; }
        .btn-confirm:disabled { opacity:.5;cursor:not-allowed; }
        .modal-back { color:var(--purple-light);font-size:12px;cursor:pointer;margin-bottom:10px;display:inline-block; }
        .modal-back:hover { text-decoration:underline; }
      `}</style>

      <div className="pf-root">
        <div className="ambient"><div className="blob b1" /><div className="blob b2" /></div>

        <div className="pf-content">
          {/* Header */}
          <div className="pf-header">
            <div className="pf-eyebrow">Portfolio Intelligence</div>
            <h1 className="pf-title">Portfolio Analysis</h1>
            <p className="pf-sub">Detailed breakdown of your investments across holdings and sectors</p>
          </div>

          {/* Summary cards */}
          <div className="summary-grid">
            {summaryCards.map((c, i) => (
              <div key={i} className="sum-card">
                <div className="sum-label">{c.label}<span className="sum-icon">{c.icon}</span></div>
                <div className="sum-val">{c.value}</div>
                {c.up !== null
                  ? <span className={`sum-badge ${c.up ? "up" : "down"}`}>{c.up ? "↑" : "↓"} {c.sub}</span>
                  : <span className="sum-badge neutral">{c.sub}</span>
                }
              </div>
            ))}
          </div>

          {/* Charts */}
          {holdings.length > 0 && (
            <div className="charts-row">
              {/* Pie */}
              <div className="panel">
                <div className="panel-header">
                  <span className="panel-title">Portfolio Allocation</span>
                  <span className="panel-badge">{holdings.length} stocks</span>
                </div>
                <div className="panel-body">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={allocation} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                        {allocation.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip content={({ active, payload }) => active && payload?.length ? (
                        <div className="custom-tooltip">
                          <div className="tt-label">{payload[0].name}</div>
                          <div className="tt-val">{payload[0].value}%</div>
                        </div>
                      ) : null} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pie-legend">
                    {allocation.map((a, i) => (
                      <div key={i} className="pie-leg-item">
                        <div className="pie-leg-dot" style={{ background: COLORS[i % COLORS.length] }} />
                        {a.name} {a.value}%
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bar - sector */}
              <div className="panel">
                <div className="panel-header">
                  <span className="panel-title">Sector Distribution</span>
                  <span className="panel-badge">{sectorData.length} sectors</span>
                </div>
                <div className="panel-body">
                  {sectorData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={sectorData} barSize={36}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: "#6b6b80", fontSize: 11, fontFamily: "Bold" }} axisLine={{ stroke: "rgba(255,255,255,.06)" }} tickLine={false} />
                        <YAxis tick={{ fill: "#6b6b80", fontSize: 11, fontFamily: "Bold" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                        <Tooltip cursor={{ fill: "rgba(124,58,237,.07)" }} content={({ active, payload }) => active && payload?.length ? (
                          <div className="custom-tooltip">
                            <div className="tt-label">{payload[0].payload.name}</div>
                            <div className="tt-val">₹{payload[0].value.toLocaleString("en-IN")}</div>
                          </div>
                        ) : null} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {sectorData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="empty-state"><div className="empty-text">Add stocks to see sector breakdown</div></div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Holdings table */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">All Holdings</span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="panel-badge">{holdings.length} positions</span>
                <button className="btn-add" onClick={() => setShowModal(true)}>
                  + Add Stock
                </button>
              </div>
            </div>

            {holdings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">◈</div>
                <div className="empty-text">No holdings yet. Click <strong>+ Add Stock</strong> to get started.</div>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="holdings-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Sector</th>
                      <th>Shares</th>
                      <th>Buy Price</th>
                      <th>Cur. Price</th>
                      <th>Value</th>
                      <th>P&L</th>
                      <th>Allocation</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h, idx) => {
                      const pct = totalCurrent > 0 ? Math.round(((h.currentValue || h.buyPrice * h.shares) / totalCurrent) * 100) : 0;
                      const pnl = parseFloat(h.pnlPct || 0);
                      return (
                        <tr key={idx}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[idx % COLORS.length], flexShrink: 0 }} />
                              <div>
                                <div className="td-symbol-name">{h.symbol}</div>
                                {h.name && h.name !== h.symbol && <div className="td-sector-tag">{h.name}</div>}
                              </div>
                            </div>
                          </td>
                          <td><span className="td-sector-tag">{h.sector || "—"}</span></td>
                          <td className="td-muted">{h.shares}</td>
                          <td className="td-muted">₹{(h.buyPrice || 0).toLocaleString("en-IN")}</td>
                          <td className="td-muted">₹{(h.currentPrice || h.buyPrice || 0).toLocaleString("en-IN")}</td>
                          <td className="td-val">₹{Math.round(h.currentValue || h.buyPrice * h.shares).toLocaleString("en-IN")}</td>
                          <td>
                            <span className={`badge-change ${pnl >= 0 ? "badge-up" : "badge-down"}`}>
                              {pnl >= 0 ? "↑" : "↓"} {Math.abs(pnl)}%
                            </span>
                          </td>
                          <td>
                            <div className="alloc-bar-wrap">
                              <div className="alloc-track">
                                <div className="alloc-fill" style={{ width: `${pct}%`, background: COLORS[idx % COLORS.length] }} />
                              </div>
                              <span className="alloc-pct">{pct}%</span>
                            </div>
                          </td>
                          <td>
                            <button className="btn-del" disabled={deleting === h.symbol} onClick={() => handleRemove(h.symbol)}>
                              {deleting === h.symbol ? "…" : "✕"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Stock Picker Modal ── */}
      {showModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{selectedStock ? "Set Details" : "Add Stock"}</span>
              <span className="modal-close" onClick={() => { setShowModal(false); setSelectedStock(null); setSearch(""); }}>✕</span>
            </div>

            {!selectedStock ? (
              <>
                <div className="modal-search-wrap">
                  <input
                    className="modal-search"
                    placeholder="Search by symbol, name or sector…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="stock-list">
                  {filteredStocks.map((s, i) => (
                    <div key={i} className="stock-item" onClick={() => handleSelectStock(s)}>
                      <div>
                        <div className="stock-sym">{s.symbol}</div>
                        <div className="stock-name">{s.name}</div>
                      </div>
                      <div className="stock-right">
                        <div className="stock-price">₹{s.price.toLocaleString("en-IN")}</div>
                        <div className="stock-sector">{s.sector}</div>
                      </div>
                    </div>
                  ))}
                  {filteredStocks.length === 0 && (
                    <div className="empty-state"><div className="empty-text">No stocks found for "{search}"</div></div>
                  )}
                </div>
              </>
            ) : (
              <div className="modal-form">
                <span className="modal-back" onClick={() => setSelectedStock(null)}>← Back to list</span>
                <div className="selected-banner">
                  <div>
                    <div className="sel-sym">{selectedStock.symbol}</div>
                    <div className="sel-name">{selectedStock.name}</div>
                  </div>
                  <div className="sel-price">₹{selectedStock.price.toLocaleString("en-IN")}</div>
                </div>
                <div className="form-row">
                  <div className="form-group-modal">
                    <label>Number of Shares</label>
                    <input className="form-input" type="number" min="1" placeholder="e.g. 10" value={shares} onChange={e => setShares(e.target.value)} />
                  </div>
                  <div className="form-group-modal">
                    <label>Buy Price (₹)</label>
                    <input className="form-input" type="number" min="0.01" step="0.01" placeholder="e.g. 2847" value={buyPrice} onChange={e => setBuyPrice(e.target.value)} />
                  </div>
                </div>
                <button className="btn-confirm" disabled={!shares || !buyPrice || adding} onClick={handleAddHolding}>
                  {adding ? "Adding…" : `Add ${selectedStock.symbol} to Portfolio`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
