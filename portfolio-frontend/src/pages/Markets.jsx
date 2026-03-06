import { useState, useEffect } from "react";

const API = "http://localhost:5001/api";

export default function Markets() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchMarket = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/market`);
      if (!res.ok) throw new Error("Failed to load market data");
      const json = await res.json();
      setData(json);
      setLastUpdated(new Date());
    } catch (e) {
      setError("Could not fetch live data. Check backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarket();
    // Auto-refresh every 60 seconds
    const timer = setInterval(fetchMarket, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300&family=DM+Sans:wght@300;400;500&display=swap');
        :root {
          --purple:#7c3aed; --purple-light:#a78bfa; --pink:#db2777;
          --bg:#0c0c0f; --surface:rgba(18,18,26,.92);
          --border:rgba(255,255,255,0.07); --border2:rgba(255,255,255,0.04);
          --text:#e2e2e8; --muted:#6b6b80; --muted2:#3a3a52;
          --green:#34d399; --red:#f87171;
        }
        .mk-root { padding:40px 44px; font-family:'Bold',sans-serif; color:var(--text); }
        .mk-head { display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:36px; }
        .mk-eyebrow { font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--purple-light);font-weight:500;margin-bottom:10px; }
        .mk-title   { font-family:'Bold',serif;font-size:clamp(34px,4vw,50px);font-weight:300;letter-spacing:-.02em;color:#f0f0f5;line-height:1.05;margin-bottom:8px; }
        .mk-sub     { font-size:14px;color:var(--muted);font-weight:300; }

        .refresh-btn {
          display:inline-flex;align-items:center;gap:6px;
          padding:8px 16px;border-radius:9px;
          background:rgba(124,58,237,.12);border:1px solid rgba(124,58,237,.25);
          color:var(--purple-light);font-size:13px;font-weight:500;
          cursor:pointer;transition:background .15s;
          font-family:'Bold',sans-serif;
        }
        .refresh-btn:hover { background:rgba(124,58,237,.22); }
        .refresh-btn:disabled { opacity:.5;cursor:not-allowed; }
        .last-updated { font-size:11px;color:var(--muted2);margin-top:6px;text-align:right; }

        /* Index cards */
        .idx-grid { display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px; }
        @media(max-width:900px){.idx-grid{grid-template-columns:1fr 1fr;}}
        .idx-card {
          background:var(--surface);border:1px solid var(--border);border-radius:14px;
          padding:22px 22px;position:relative;overflow:hidden;
          transition:border-color .2s,transform .2s;
        }
        .idx-card:hover{border-color:rgba(124,58,237,.25);transform:translateY(-2px);}
        .idx-card::before{content:'';position:absolute;top:0;left:15%;right:15%;height:1px;background:linear-gradient(90deg,transparent,rgba(124,58,237,.35),transparent);}
        .idx-name{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);font-weight:500;margin-bottom:14px;}
        .idx-val{font-family:'Bold',serif;font-size:26px;font-weight:400;color:var(--text);line-height:1;letter-spacing:-.02em;margin-bottom:10px;}
        .badge-up{display:inline-flex;align-items:center;gap:3px;padding:4px 10px;border-radius:100px;font-size:11.5px;font-weight:500;background:rgba(52,211,153,.1);color:var(--green);border:1px solid rgba(52,211,153,.2);}
        .badge-down{display:inline-flex;align-items:center;gap:3px;padding:4px 10px;border-radius:100px;font-size:11.5px;font-weight:500;background:rgba(248,113,113,.1);color:var(--red);border:1px solid rgba(248,113,113,.2);}

        /* Two col */
        .mk-two-col{display:grid;grid-template-columns:1.4fr 1fr;gap:16px;margin-bottom:24px;}
        @media(max-width:900px){.mk-two-col{grid-template-columns:1fr;}}

        /* Panel */
        .panel{background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden;margin-bottom:16px;}
        .panel:last-child{margin-bottom:0;}
        .panel-header{padding:18px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
        .panel-title{font-family:'Bold',serif;font-size:19px;font-weight:500;color:var(--text);}
        .panel-badge{font-size:10px;padding:3px 9px;border-radius:100px;background:rgba(124,58,237,.12);border:1px solid rgba(124,58,237,.2);color:var(--purple-light);letter-spacing:.06em;text-transform:uppercase;}
        .live-dot{width:6px;height:6px;border-radius:50%;background:#34d399;box-shadow:0 0 6px rgba(52,211,153,.6);animation:ldot 2s ease-in-out infinite;display:inline-block;margin-right:6px;}
        @keyframes ldot{0%,100%{opacity:1}50%{opacity:.4}}

        /* Top movers table */
        .wl-table{width:100%;border-collapse:collapse;}
        .wl-table th{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted2);font-weight:500;padding:0 20px 14px;text-align:left;border-bottom:1px solid var(--border);}
        .wl-table td{padding:14px 20px;border-bottom:1px solid var(--border2);font-size:13.5px;}
        .wl-table tr:last-child td{border-bottom:none;}
        .wl-table tbody tr{transition:background .15s;}
        .wl-table tbody tr:hover{background:rgba(255,255,255,.02);}
        .td-sym{font-family:'Bold',serif;font-size:16px;font-weight:500;color:var(--text);}
        .td-name{font-size:11px;color:var(--muted);font-weight:300;}
        .td-price{color:var(--text);font-weight:400;}
        .td-muted{color:var(--muted);font-weight:300;}

        /* Sector heat */
        .sector-list{display:flex;flex-direction:column;gap:12px;padding:24px;}
        .sector-row{display:flex;align-items:center;gap:12px;}
        .sector-name{font-size:13px;color:var(--muted);font-weight:300;width:90px;flex-shrink:0;}
        .sector-track{flex:1;height:6px;background:rgba(255,255,255,.06);border-radius:100px;overflow:hidden;}
        .sector-fill{height:100%;border-radius:100px;}
        .sector-fill.pos{background:linear-gradient(90deg,rgba(52,211,153,.4),rgba(52,211,153,.8));}
        .sector-fill.neg{background:linear-gradient(90deg,rgba(248,113,113,.4),rgba(248,113,113,.8));}
        .sector-val{font-size:12px;font-weight:500;width:55px;text-align:right;}
        .sector-val.pos{color:var(--green);}
        .sector-val.neg{color:var(--red);}

        /* Skeleton / loading */
        .skeleton { background:rgba(255,255,255,.05);border-radius:8px;animation:pulse 1.5s ease-in-out infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }

        /* Error */
        .error-box { background:rgba(248,113,113,.08);border:1px solid rgba(248,113,113,.2);border-radius:10px;padding:20px;color:var(--red);font-size:14px;text-align:center;margin-bottom:20px; }
      `}</style>

      <div className="mk-root">
        <div className="mk-head">
          <div>
            <div className="mk-eyebrow">Market Intelligence</div>
            <h1 className="mk-title">Markets</h1>
            <p className="mk-sub">Live indices, top movers and sector performance · via Yahoo Finance</p>
          </div>
          <div>
            <button className="refresh-btn" onClick={fetchMarket} disabled={loading}>
              {loading ? "⟳ Loading…" : "⟳ Refresh"}
            </button>
            {lastUpdated && (
              <div className="last-updated">
                Updated {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </div>
            )}
          </div>
        </div>

        {error && <div className="error-box">⚠ {error}</div>}

        {/* Index cards */}
        {loading && !data ? (
          <div className="idx-grid">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="idx-card">
                <div className="skeleton" style={{ height: 12, width: "60%", marginBottom: 18 }} />
                <div className="skeleton" style={{ height: 28, width: "80%", marginBottom: 14 }} />
                <div className="skeleton" style={{ height: 20, width: "40%" }} />
              </div>
            ))}
          </div>
        ) : data?.indices && (
          <div className="idx-grid">
            {data.indices.map((idx, i) => (
              <div key={i} className="idx-card">
                <div className="idx-name">{idx.name}</div>
                <div className="idx-val">{idx.value}</div>
                <span className={idx.up ? "badge-up" : "badge-down"}>
                  {idx.up ? "↑" : "↓"} {idx.change}%
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Top movers + Sector performance */}
        <div className="mk-two-col">
          {/* Top movers */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Top Movers</span>
              <span className="panel-badge"><span className="live-dot" />Live</span>
            </div>
            {loading && !data ? (
              <div style={{ padding: "20px 24px" }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                    <div><div className="skeleton" style={{ height: 14, width: 80, marginBottom: 6 }} /><div className="skeleton" style={{ height: 10, width: 120 }} /></div>
                    <div style={{ textAlign: "right" }}><div className="skeleton" style={{ height: 14, width: 60, marginBottom: 6 }} /><div className="skeleton" style={{ height: 10, width: 40, marginLeft: "auto" }} /></div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="wl-table">
                  <thead><tr><th>Symbol</th><th>Price</th><th>Change</th></tr></thead>
                  <tbody>
                    {(data?.topMovers || []).map((s, i) => (
                      <tr key={i}>
                        <td>
                          <div className="td-sym">{s.symbol}</div>
                          <div className="td-name">{s.name}</div>
                        </td>
                        <td><span className="td-price">{s.price}</span></td>
                        <td>
                          <span className={s.up ? "badge-up" : "badge-down"}>
                            {s.up ? "↑" : "↓"} {Math.abs(s.change)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                    {!loading && (!data?.topMovers || data.topMovers.length === 0) && (
                      <tr><td colSpan={3} style={{ textAlign: "center", color: "var(--muted)", padding: "20px" }}>No data available</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Sector performance */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Sector Performance</span>
              <span className="panel-badge">Today</span>
            </div>
            {loading && !data ? (
              <div style={{ padding: "24px" }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                    <div className="skeleton" style={{ height: 10, width: 70 }} />
                    <div className="skeleton" style={{ flex: 1, height: 6 }} />
                    <div className="skeleton" style={{ height: 10, width: 40 }} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="sector-list">
                {(data?.sectorPerf || []).map((s, i) => {
                  const maxVal = Math.max(...(data?.sectorPerf || []).map(x => Math.abs(x.change)), 0.1);
                  const pct = (Math.abs(s.change) / maxVal) * 100;
                  return (
                    <div key={i} className="sector-row">
                      <span className="sector-name">{s.name}</span>
                      <div className="sector-track">
                        <div className={`sector-fill ${s.change >= 0 ? "pos" : "neg"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className={`sector-val ${s.change >= 0 ? "pos" : "neg"}`}>
                        {s.change > 0 ? "+" : ""}{s.change}%
                      </span>
                    </div>
                  );
                })}
                {!loading && (!data?.sectorPerf || data.sectorPerf.length === 0) && (
                  <div style={{ color: "var(--muted)", fontSize: 13, textAlign: "center" }}>No sector data available</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
