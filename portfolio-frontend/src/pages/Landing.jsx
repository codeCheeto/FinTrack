import { Link } from "react-router-dom";

export default function Landing() {
  const features = [
    { icon: "▲", title: "Real-time Analytics", desc: "Track your investments with live portfolio updates and performance metrics" },
    { icon: "◆", title: "AI-Powered Insights", desc: "Get intelligent recommendations and market analysis from our AI assistant" },
    { icon: "■", title: "Portfolio Management", desc: "Organize and optimize your holdings with detailed performance tracking" },
    { icon: "●", title: "Growth Tracking", desc: "Monitor your ROI and investment returns over time with detailed charts" },
    { icon: "◈", title: "Secure & Private", desc: "Your investment data is encrypted and protected with enterprise-grade security" },
    { icon: "⬡", title: "Easy Integration", desc: "Seamlessly connect your brokerage accounts and sync your portfolio" },
  ];

  const steps = [
    { num: "01", title: "Sign Up", desc: "Create your free FinTrack account in seconds" },
    { num: "02", title: "Connect", desc: "Link your investment accounts securely" },
    { num: "03", title: "Track", desc: "Start monitoring your portfolio in real-time" },
  ];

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
          --bg2: #101014;
          --border: rgba(255,255,255,0.07);
          --text: #e2e2e8;
          --muted: #6b6b80;
          --muted2: #3a3a52;
        }

        body { background: var(--bg); }

        .l-root {
          background: var(--bg);
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          overflow-x: hidden;
          min-height: 100vh;
        }

        /* ── Ambient layer ── */
        .ambient {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }
        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(130px);
          animation: drift 14s ease-in-out infinite alternate;
        }
        .b1 { width:600px;height:600px; background:radial-gradient(circle,rgba(124,58,237,.15) 0%,transparent 70%); top:-150px;left:-150px; animation-delay:0s; }
        .b2 { width:450px;height:450px; background:radial-gradient(circle,rgba(219,39,119,.10) 0%,transparent 70%); bottom:-100px;right:-100px; animation-delay:-5s; }
        .b3 { width:350px;height:350px; background:radial-gradient(circle,rgba(59,130,246,.08) 0%,transparent 70%); top:50%;left:55%; animation-delay:-10s; }
        @keyframes drift {
          0%   { transform: translate(0,0) scale(1); }
          100% { transform: translate(40px,25px) scale(1.06); }
        }

        /* Fine grid */
        .ambient::after {
          content:'';
          position:absolute;
          inset:0;
          background-image:
            linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),
            linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px);
          background-size: 48px 48px;
        }

        /* ── Nav ── */
        .nav {
          position: sticky;
          top: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 64px;
          background: rgba(12,12,15,.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
        }
        .nav-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }
        .nav-icon {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--purple), var(--pink));
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; color: #fff;
        }
        .nav-name {
          font-family: 'Bold', serif;
          font-size: 22px;
          font-weight: 500;
          color: var(--text);
          letter-spacing: 0.01em;
        }
        .nav-login {
          padding: 10px 26px;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--purple), #9333ea);
          color: #fff;
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 500;
          letter-spacing: 0.03em;
          transition: transform .15s, box-shadow .2s;
          box-shadow: 0 4px 20px rgba(124,58,237,.3);
        }
        .nav-login:hover { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(124,58,237,.45); }

        /* ── Sections wrapper ── */
        .content { position: relative; z-index: 1; }

        /* ── Hero ── */
        .hero {
          max-width: 1200px;
          margin: 0 auto;
          padding: 120px 64px 100px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: center;
        }
        @media(max-width:900px) { .hero { grid-template-columns:1fr; padding:80px 32px; } }

        .hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--purple-light);
          background: rgba(124,58,237,.1);
          border: 1px solid rgba(124,58,237,.2);
          border-radius: 100px;
          padding: 6px 14px;
          margin-bottom: 28px;
        }
        .hero-eyebrow-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: var(--purple-light);
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:.5; transform:scale(.8); }
        }

        .hero-title {
          font-family: 'Bold', serif;
          font-size: clamp(48px, 5.5vw, 72px);
          font-weight: 300;
          line-height: 1.05;
          letter-spacing: -0.02em;
          color: #f0f0f5;
          margin-bottom: 20px;
        }
        .hero-title em {
          font-style: italic;
          background: linear-gradient(135deg, var(--purple-light), var(--pink));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-sub {
          font-size: 16px;
          line-height: 1.75;
          color: var(--muted);
          font-weight: 300;
          margin-bottom: 40px;
          max-width: 440px;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 56px;
        }
        .btn-primary {
          padding: 13px 32px;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--purple), #9333ea);
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: .03em;
          box-shadow: 0 4px 24px rgba(124,58,237,.35);
          transition: transform .15s, box-shadow .2s;
        }
        .btn-primary:hover { transform:translateY(-2px); box-shadow:0 8px 32px rgba(124,58,237,.5); }
        .btn-secondary {
          padding: 13px 32px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: rgba(255,255,255,.03);
          color: var(--muted);
          font-size: 14px;
          font-weight: 400;
          cursor: pointer;
          transition: border-color .2s, color .2s;
        }
        .btn-secondary:hover { border-color: rgba(255,255,255,.15); color: var(--text); }

        .hero-stats {
          display: flex;
          gap: 40px;
          padding-top: 40px;
          border-top: 1px solid var(--border);
        }
        .stat-val {
          font-family: 'Bold', serif;
          font-size: 32px;
          font-weight: 500;
          background: linear-gradient(135deg, var(--purple-light), var(--text));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
          margin-bottom: 4px;
        }
        .stat-label { font-size: 12px; color: var(--muted); font-weight: 300; letter-spacing:.02em; }

        /* Hero visual */
        .hero-visual {
          position: relative;
        }
        .hero-card {
          border-radius: 20px;
          background: rgba(18,18,24,.9);
          border: 1px solid var(--border);
          backdrop-filter: blur(20px);
          overflow: hidden;
          box-shadow: 0 32px 64px rgba(0,0,0,.5), 0 0 0 1px rgba(124,58,237,.08);
          animation: cardIn .9s cubic-bezier(.16,1,.3,1) both .2s;
        }
        @keyframes cardIn {
          from { opacity:0; transform:translateY(30px) scale(.97); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        .hero-card-header {
          padding: 20px 24px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .hch-left { font-family:'Bold',serif; font-size:18px; color:var(--text); font-weight:400; }
        .hch-badge {
          font-size:11px;
          padding:4px 10px;
          border-radius:100px;
          background:rgba(124,58,237,.15);
          border:1px solid rgba(124,58,237,.25);
          color:var(--purple-light);
          letter-spacing:.05em;
        }
        .chart-area {
          padding: 24px;
          height: 200px;
          position: relative;
          overflow: hidden;
        }
        .chart-bars {
          display: flex;
          align-items: flex-end;
          gap: 8px;
          height: 100%;
        }
        .bar {
          flex: 1;
          border-radius: 6px 6px 0 0;
          background: linear-gradient(to top, rgba(124,58,237,.3), rgba(124,58,237,.7));
          border: 1px solid rgba(124,58,237,.4);
          border-bottom: none;
          transition: opacity .3s;
          animation: barUp .8s cubic-bezier(.16,1,.3,1) both;
        }
        .bar:hover { opacity:.8; }
        @keyframes barUp {
          from { transform:scaleY(0); transform-origin:bottom; }
          to   { transform:scaleY(1); transform-origin:bottom; }
        }
        .bar:nth-child(1)  { height:45%; animation-delay:.1s; }
        .bar:nth-child(2)  { height:62%; animation-delay:.15s; }
        .bar:nth-child(3)  { height:38%; animation-delay:.2s; }
        .bar:nth-child(4)  { height:75%; animation-delay:.25s; }
        .bar:nth-child(5)  { height:55%; animation-delay:.3s; }
        .bar:nth-child(6)  { height:88%; animation-delay:.35s; background:linear-gradient(to top,rgba(167,139,250,.4),rgba(167,139,250,.9)); border-color:rgba(167,139,250,.5); }
        .bar:nth-child(7)  { height:70%; animation-delay:.4s; }
        .bar:nth-child(8)  { height:82%; animation-delay:.45s; }
        .bar:nth-child(9)  { height:65%; animation-delay:.5s; }
        .bar:nth-child(10) { height:92%; animation-delay:.55s; background:linear-gradient(to top,rgba(219,39,119,.3),rgba(219,39,119,.7)); border-color:rgba(219,39,119,.4); }

        .hero-card-footer {
          padding: 16px 24px;
          border-top: 1px solid var(--border);
          display: flex;
          gap: 24px;
        }
        .kpi { display:flex; flex-direction:column; gap:3px; }
        .kpi-label { font-size:10px; color:var(--muted); letter-spacing:.07em; text-transform:uppercase; }
        .kpi-val { font-family:'Bold',serif; font-size:22px; font-weight:500; color:var(--text); }
        .kpi-val.up { color:#34d399; }
        .kpi-val.down { color:#f87171; }

        /* floating pill */
        .float-pill {
          position: absolute;
          top: -18px; right: 24px;
          background: rgba(18,18,24,.95);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 10px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          backdrop-filter: blur(12px);
          box-shadow: 0 8px 32px rgba(0,0,0,.4);
          animation: float 6s ease-in-out infinite;
        }
        @keyframes float {
          0%,100% { transform:translateY(0); }
          50% { transform:translateY(-6px); }
        }
        .fp-dot { width:8px;height:8px;border-radius:50%;background:#34d399; box-shadow:0 0 8px #34d39966; }
        .fp-text { font-size:12px; color:var(--text); }
        .fp-val { font-family:'Bold',serif; font-size:16px; font-weight:500; color:#34d399; }

        /* ── Section common ── */
        .section {
          max-width: 1200px;
          margin: 0 auto;
          padding: 100px 64px;
          border-top: 1px solid var(--border);
        }
        @media(max-width:768px){ .section { padding:60px 32px; } }

        .section-eyebrow {
          font-size: 10.5px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--purple-light);
          font-weight: 500;
          margin-bottom: 14px;
        }
        .section-title {
          font-family: 'Bold', serif;
          font-size: clamp(32px,4vw,48px);
          font-weight: 300;
          letter-spacing: -0.02em;
          color: #f0f0f5;
          margin-bottom: 16px;
          line-height: 1.1;
        }
        .section-sub {
          font-size: 15px;
          color: var(--muted);
          font-weight: 300;
          line-height: 1.7;
          max-width: 520px;
          margin-bottom: 64px;
        }

        /* ── Features grid ── */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: var(--border);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
        }
        @media(max-width:900px){ .features-grid { grid-template-columns:1fr 1fr; } }
        @media(max-width:580px){ .features-grid { grid-template-columns:1fr; } }

        .feat-card {
          padding: 36px 32px;
          background: rgba(18,18,24,.9);
          position: relative;
          overflow: hidden;
          transition: background .2s;
        }
        .feat-card:hover { background: rgba(28,28,36,.95); }
        .feat-card::after {
          content: '';
          position: absolute;
          inset: 0;
          opacity: 0;
          background: radial-gradient(circle at 30% 50%, rgba(124,58,237,.08), transparent 60%);
          transition: opacity .3s;
        }
        .feat-card:hover::after { opacity: 1; }

        .feat-icon {
          font-size: 20px;
          color: var(--purple-light);
          margin-bottom: 20px;
          display: block;
          line-height: 1;
        }
        .feat-title {
          font-family: 'Bold', serif;
          font-size: 20px;
          font-weight: 500;
          color: var(--text);
          margin-bottom: 10px;
        }
        .feat-desc {
          font-size: 13.5px;
          color: var(--muted);
          font-weight: 300;
          line-height: 1.65;
        }

        /* ── How it works ── */
        .steps-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2px;
          position: relative;
        }
        @media(max-width:768px){ .steps-row { grid-template-columns:1fr; } }

        .step {
          padding: 40px 0;
          position: relative;
        }
        .step:not(:last-child)::after {
          content: '';
          position: absolute;
          right: 0; top: 52px;
          width: 1px;
          height: 32px;
          background: linear-gradient(to bottom, var(--purple-light), transparent);
          opacity: .3;
        }
        @media(max-width:768px){ .step:not(:last-child)::after { display:none; } }

        .step-num {
          font-family: 'Bold', serif;
          font-size: 72px;
          font-weight: 300;
          line-height: 1;
          letter-spacing: -0.04em;
          background: linear-gradient(135deg, rgba(124,58,237,.4), rgba(124,58,237,.08));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 16px;
        }
        .step-title {
          font-family: 'Bold', serif;
          font-size: 26px;
          font-weight: 500;
          color: var(--text);
          margin-bottom: 10px;
        }
        .step-desc { font-size: 14px; color: var(--muted); font-weight: 300; line-height: 1.65; }
        .step-line {
          width: 40px;
          height: 1px;
          background: linear-gradient(90deg, var(--purple-light), transparent);
          margin-bottom: 20px;
        }

        /* ── Testimonials ── */
        .test-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        @media(max-width:900px){ .test-grid { grid-template-columns:1fr; } }

        .test-card {
          padding: 32px;
          background: rgba(18,18,24,.85);
          border: 1px solid var(--border);
          border-radius: 16px;
          position: relative;
          overflow: hidden;
          transition: border-color .2s, transform .2s;
        }
        .test-card:hover { border-color: rgba(124,58,237,.3); transform: translateY(-3px); }
        .test-card::before {
          content: '\\201C';
          position: absolute;
          top: 12px; right: 20px;
          font-family: 'Bold', serif;
          font-size: 80px;
          color: rgba(124,58,237,.12);
          line-height: 1;
          pointer-events: none;
        }
        .test-avatar {
          width: 44px; height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--purple), var(--pink));
          display: flex; align-items: center; justify-content: center;
          font-size: 13px;
          font-weight: 500;
          color: #fff;
          margin-bottom: 20px;
          letter-spacing: .02em;
        }
        .test-text {
          font-size: 14px;
          color: #aaaabc;
          font-weight: 300;
          line-height: 1.7;
          font-style: italic;
          margin-bottom: 20px;
        }
        .test-name {
          font-family: 'Bold', serif;
          font-size: 17px;
          font-weight: 500;
          color: var(--text);
          margin-bottom: 3px;
        }
        .test-role { font-size: 12px; color: var(--muted); font-weight: 300; letter-spacing: .03em; }

        /* ── CTA ── */
        .cta-box {
          border-radius: 20px;
          background: rgba(18,18,24,.9);
          border: 1px solid var(--border);
          padding: 80px 64px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .cta-box::before {
          content: '';
          position: absolute;
          top: 0; left: 20%; right: 20%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(124,58,237,.6), transparent);
        }
        .cta-box::after {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 0%, rgba(124,58,237,.08) 0%, transparent 60%);
          pointer-events: none;
        }
        .cta-title {
          font-family: 'Bold', serif;
          font-size: clamp(36px, 4vw, 54px);
          font-weight: 300;
          letter-spacing: -0.02em;
          color: #f0f0f5;
          line-height: 1.1;
          margin-bottom: 16px;
          position: relative; z-index: 1;
        }
        .cta-title em {
          font-style: italic;
          background: linear-gradient(135deg, var(--purple-light), var(--pink));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .cta-sub { font-size:15px; color:var(--muted); font-weight:300; line-height:1.7; max-width:480px; margin:0 auto 40px; position:relative; z-index:1; }

        /* ── Footer ── */
        .footer {
          border-top: 1px solid var(--border);
          padding: 40px 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .footer-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .footer-brand-name { font-family:'Bold',serif; font-size:18px; color:var(--muted); font-weight:400; }
        .footer-copy { font-size:12px; color:var(--muted2); font-weight:300; }
        .footer-links { display:flex; gap:20px; }
        .footer-links a { font-size:12px; color:var(--muted2); text-decoration:none; transition:color .2s; }
        .footer-links a:hover { color:var(--muted); }
        @media(max-width:700px){ .footer { flex-direction:column; gap:20px; text-align:center; padding:32px; } }
      `}</style>

      <div className="l-root">
        {/* Ambient */}
        <div className="ambient">
          <div className="blob b1" />
          <div className="blob b2" />
          <div className="blob b3" />
        </div>

        {/* Nav */}
        <nav className="nav">
          <a href="/" className="nav-brand" style={{ textDecoration: 'none' }}>
            <div className="nav-icon">✦</div>
            <span className="nav-name">FinTrack</span>
          </a>
          <Link to="/login" className="nav-login">Sign in</Link>
        </nav>

        <div className="content">
          {/* Hero */}
          <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '120px 64px 100px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
            <div>
              <div className="hero-eyebrow">
                <span className="hero-eyebrow-dot" />
                Investment Intelligence Platform
              </div>
              <h1 className="hero-title">
                Invest with<br />
                clarity &amp; conviction
              </h1>
              <p className="hero-sub">
                Manage your portfolio with real-time analytics, AI-powered insights, and professional-grade tools designed for modern investors.
              </p>
              <div className="hero-actions">
                <Link to="/login" className="btn-primary">Get Started Free</Link>
              </div>
              <div className="hero-stats">
                <div><div className="stat-val">50K+</div><div className="stat-label">Active Investors</div></div>
                <div><div className="stat-val">₹5B+</div><div className="stat-label">Assets Managed</div></div>
                <div><div className="stat-val">98%</div><div className="stat-label">Satisfaction Rate</div></div>
              </div>
            </div>

            {/* Visual */}
            <div className="hero-visual">
              <div className="hero-card">
                <div className="hero-card-header">
                  <span className="hch-left">Portfolio Overview</span>
                  <span className="hch-badge">Live</span>
                </div>
                <div className="chart-area">
                  <div className="chart-bars">
                    {Array.from({ length: 10 }).map((_, i) => <div key={i} className="bar" />)}
                  </div>
                </div>
                <div className="hero-card-footer">
                  <div className="kpi"><span className="kpi-label">Total Value</span><span className="kpi-val">₹24.8L</span></div>
                  <div className="kpi"><span className="kpi-label">Today's Gain</span><span className="kpi-val up">+₹12,430</span></div>
                  <div className="kpi"><span className="kpi-label">All-time ROI</span><span className="kpi-val up">+68.4%</span></div>
                </div>
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="section">
            <div className="section-eyebrow">Capabilities</div>
            <h2 className="section-title">Built for serious investors</h2>
            <p className="section-sub">Everything you need to manage your investments with precision and confidence.</p>
            <div className="features-grid">
              {features.map((f, i) => (
                <div key={i} className="feat-card">
                  <span className="feat-icon">{f.icon}</span>
                  <div className="feat-title">{f.title}</div>
                  <p className="feat-desc">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="section">
            <div className="cta-box">
              <h2 className="cta-title">Start investing<br />smarter today</h2>
              <p className="cta-sub">Join our community of successful investors and take control of your financial future.</p>
              <Link to="/login" className="btn-primary" style={{ display: 'inline-block', position: 'relative', zIndex: 1 }}>Create Free Account</Link>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-brand">
            <div className="nav-icon" style={{ width: 28, height: 28, borderRadius: 8, fontSize: 14 }}>✦</div>
            <span className="footer-brand-name">FinTrack</span>
          </div>
          <span className="footer-copy">© 2026 Lumière. All rights reserved.</span>
          <div className="footer-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Contact</a>
          </div>
        </footer>
      </div>
    </>
  );
}
