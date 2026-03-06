export default function Analytics() {
  const monthlyReturns = [
    { month: "Aug", value: 2.1 },
    { month: "Sep", value: -1.4 },
    { month: "Oct", value: 3.8 },
    { month: "Nov", value: 1.2 },
    { month: "Dec", value: 4.5 },
    { month: "Jan", value: -0.8 },
    { month: "Feb", value: 6.2 },
  ];

  const riskMetrics = [
    { label: "Sharpe Ratio", value: "1.84", sub: "Risk-adjusted return", good: true },
    { label: "Beta", value: "0.92", sub: "vs Nifty 50", good: true },
    { label: "Max Drawdown", value: "-8.3%", sub: "Peak to trough", good: false },
    { label: "Volatility", value: "12.4%", sub: "Annualised std dev", good: null },
  ];

  const topMovers = [
    { symbol: "INFY",     change: 8.5,  value: "₹1,80,000", dir: 1 },
    { symbol: "RELIANCE", change: 5.2,  value: "₹1,40,000", dir: 1 },
    { symbol: "HDFC",     change: 3.2,  value: "₹87,500",   dir: 1 },
    { symbol: "WIPRO",    change: -1.5, value: "₹45,000",   dir: -1 },
    { symbol: "TCS",      change: -2.1, value: "₹97,500",   dir: -1 },
  ];

  const maxAbs = Math.max(...monthlyReturns.map((r) => Math.abs(r.value)));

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
        .an-root { padding: 40px 44px; font-family:'DM Sans',sans-serif; color:var(--text); }
        .an-eyebrow { font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--purple-light);font-weight:500;margin-bottom:10px; }
        .an-title { font-family:'Bold',serif;font-size:clamp(34px,4vw,50px);font-weight:300;letter-spacing:-.02em;color:#f0f0f5;line-height:1.05;margin-bottom:8px; }
        .an-sub { font-size:14px;color:var(--muted);font-weight:300;margin-bottom:36px; }

        /* Risk metric cards */
        .risk-grid { display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px; }
        @media(max-width:900px){.risk-grid{grid-template-columns:1fr 1fr;}}
        .risk-card {
          background:var(--surface);border:1px solid var(--border);border-radius:14px;
          padding:24px 22px;position:relative;overflow:hidden;
          transition:border-color .2s,transform .2s;
        }
        .risk-card:hover{border-color:rgba(124,58,237,.25);transform:translateY(-2px);}
        .risk-card::before{content:'';position:absolute;top:0;left:15%;right:15%;height:1px;background:linear-gradient(90deg,transparent,rgba(124,58,237,.35),transparent);}
        .rc-label{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);font-weight:500;margin-bottom:14px;}
        .rc-val{font-family:'Bold',serif;font-size:34px;font-weight:400;line-height:1;letter-spacing:-.02em;margin-bottom:8px;}
        .rc-val.good{color:var(--green);}
        .rc-val.bad{color:var(--red);}
        .rc-val.neutral{color:var(--text);}
        .rc-sub{font-size:11.5px;color:var(--muted2);font-weight:300;}

        /* Two col */
        .an-two-col{display:grid;grid-template-columns:1.3fr 1fr;gap:16px;margin-bottom:24px;}
        @media(max-width:900px){.an-two-col{grid-template-columns:1fr;}}

        /* Panel */
        .panel{background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden;}
        .panel-header{padding:18px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
        .panel-title{font-family:'Bold',serif;font-size:19px;font-weight:500;color:var(--text);}
        .panel-badge{font-size:10px;padding:3px 9px;border-radius:100px;background:rgba(124,58,237,.12);border:1px solid rgba(124,58,237,.2);color:var(--purple-light);letter-spacing:.06em;text-transform:uppercase;}
        .panel-body{padding:24px;}

        /* Bar chart */
        .bar-chart { display:flex;align-items:flex-end;gap:10px;height:160px;padding-bottom:4px; }
        .bar-col { display:flex;flex-direction:column;align-items:center;flex:1;gap:6px; }
        .bar-col-track { flex:1;width:100%;display:flex;flex-direction:column;justify-content:center;position:relative;min-height:120px; }
        .bar-pos,.bar-neg { border-radius:4px;width:100%;transition:opacity .2s; }
        .bar-pos { background:linear-gradient(to top,rgba(52,211,153,.3),rgba(52,211,153,.7));border:1px solid rgba(52,211,153,.3); }
        .bar-neg { background:linear-gradient(to bottom,rgba(248,113,113,.3),rgba(248,113,113,.7));border:1px solid rgba(248,113,113,.3); }
        .bar-label { font-size:10px;color:var(--muted2);font-weight:300; }
        .bar-val { font-size:11px;font-weight:500; }
        .bar-val.pos{color:var(--green);} .bar-val.neg{color:var(--red);}
        .zero-line { position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(255,255,255,.08); }

        /* Movers table */
        .movers-table{width:100%;border-collapse:collapse;}
        .movers-table th{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted2);font-weight:500;padding:0 16px 14px;text-align:left;border-bottom:1px solid var(--border);}
        .movers-table td{padding:13px 16px;border-bottom:1px solid var(--border2);font-size:13.5px;}
        .movers-table tr:last-child td{border-bottom:none;}
        .movers-table tbody tr{transition:background .15s;}
        .movers-table tbody tr:hover{background:rgba(255,255,255,.02);}
        .td-sym{font-family:'Bold',serif;font-size:16px;font-weight:500;color:var(--text);}
        .td-muted{color:var(--muted);font-weight:300;}
        .badge-up{display:inline-flex;align-items:center;gap:3px;padding:4px 10px;border-radius:100px;font-size:11.5px;font-weight:500;background:rgba(52,211,153,.1);color:var(--green);border:1px solid rgba(52,211,153,.2);}
        .badge-down{display:inline-flex;align-items:center;gap:3px;padding:4px 10px;border-radius:100px;font-size:11.5px;font-weight:500;background:rgba(248,113,113,.1);color:var(--red);border:1px solid rgba(248,113,113,.2);}

        /* Perf summary row */
        .perf-row{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:24px;}
        @media(max-width:700px){.perf-row{grid-template-columns:1fr;}}
        .perf-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:20px 22px;}
        .perf-card-label{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:500;margin-bottom:10px;}
        .perf-card-val{font-family:'Bold',serif;font-size:28px;font-weight:400;color:var(--text);margin-bottom:4px;letter-spacing:-.02em;}
        .perf-card-sub{font-size:11.5px;color:var(--muted2);font-weight:300;}
      `}</style>

      <div className="an-root">
        <div className="an-eyebrow">Portfolio Intelligence</div>
        <h1 className="an-title">Analytics</h1>
        <p className="an-sub">Performance metrics and risk analysis for your portfolio</p>

        {/* Risk metrics */}
        <div className="risk-grid">
          {riskMetrics.map((m, i) => (
            <div key={i} className="risk-card">
              <div className="rc-label">{m.label}</div>
              <div className={`rc-val ${m.good === true ? "good" : m.good === false ? "bad" : "neutral"}`}>
                {m.value}
              </div>
              <div className="rc-sub">{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Performance summary */}
        <div className="perf-row">
          {[
            { label: "YTD Return", val: "+12.5%", sub: "Jan – Feb 2026" },
            { label: "1-Month Return", val: "+4.3%", sub: "vs benchmark +2.1%" },
            { label: "XIRR", val: "18.7%", sub: "Since inception" },
          ].map((p, i) => (
            <div key={i} className="perf-card">
              <div className="perf-card-label">{p.label}</div>
              <div className="perf-card-val">{p.val}</div>
              <div className="perf-card-sub">{p.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="an-two-col">
          {/* Monthly returns bar chart */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Monthly Returns</span>
              <span className="panel-badge">7 months</span>
            </div>
            <div className="panel-body">
              <div className="bar-chart">
                {monthlyReturns.map((r, i) => {
                  const heightPct = (Math.abs(r.value) / maxAbs) * 48;
                  return (
                    <div key={i} className="bar-col">
                      <span className={`bar-val ${r.value >= 0 ? "pos" : "neg"}`}>
                        {r.value > 0 ? "+" : ""}{r.value}%
                      </span>
                      <div className="bar-col-track">
                        <div className="zero-line" />
                        {r.value >= 0
                          ? <div className="bar-pos" style={{ height: `${heightPct}%`, marginTop: "auto" }} />
                          : <div className="bar-neg" style={{ height: `${heightPct}%` }} />
                        }
                      </div>
                      <span className="bar-label">{r.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Top movers */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Top Movers</span>
              <span className="panel-badge">Today</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table className="movers-table">
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Value</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {topMovers.map((m, i) => (
                    <tr key={i}>
                      <td><span className="td-sym">{m.symbol}</span></td>
                      <td><span className="td-muted">{m.value}</span></td>
                      <td>
                        <span className={m.dir === 1 ? "badge-up" : "badge-down"}>
                          {m.dir === 1 ? "↑" : "↓"} {Math.abs(m.change)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
