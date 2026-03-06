import { useState, useRef, useEffect } from "react";

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello. I'm your AI investment assistant. Ask me about market trends, portfolio optimization, or specific stocks.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Ollama runs locally at port 11434 — no API key needed.
      // Make sure Ollama is running: `ollama serve`
      // And the model is pulled: `ollama pull llama3.2`
      const OLLAMA_MODEL = "llama3.2"; // or "mistral", "phi3", "gemma2", etc.
      const res = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          stream: false,
          messages: [
            {
              role: "system",
              content:
                "You are an expert AI investment assistant specialising in Indian stock markets (NSE/BSE), portfolio management, and personal finance. Give concise, actionable answers. When discussing stocks mention ticker symbols. Always remind users that your responses are not financial advice.",
            },
            { role: "user", content: input },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: `⚠️ Ollama error ${res.status}: ${errText}` },
        ]);
        return;
      }

      const data = await res.json();
      const reply = data?.message?.content;
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: reply || "I couldn't process that. Try again." },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            err.message.includes("Failed to fetch")
              ? "⚠️ Cannot reach Ollama. Make sure it is running: open a terminal and run `ollama serve`, then try again."
              : `⚠️ Error: ${err.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    { icon: "▲", text: "What's the current market sentiment?" },
    { icon: "◈", text: "How should I rebalance my portfolio?" },
    { icon: "◆", text: "Which sector should I focus on?" },
    { icon: "■", text: "Analyze my INFY holding" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --purple: #7c3aed;
          --purple-light: #a78bfa;
          --pink: #db2777;
          --bg: #0c0c0f;
          --surface: rgba(18,18,26,.92);
          --surface2: rgba(24,24,34,.95);
          --border: rgba(255,255,255,0.07);
          --border2: rgba(255,255,255,0.04);
          --text: #e2e2e8;
          --muted: #6b6b80;
          --muted2: #3a3a52;
        }

        .chat-root {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: var(--bg);
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }

        /* Ambient */
        .chat-ambient {
          position: absolute; inset: 0;
          pointer-events: none; z-index: 0; overflow: hidden;
        }
        .blob {
          position: absolute; border-radius: 50%;
          filter: blur(130px);
          animation: drift 14s ease-in-out infinite alternate;
        }
        .b1 { width:500px;height:500px; background:radial-gradient(circle,rgba(124,58,237,.12) 0%,transparent 70%); top:-150px; left:-100px; }
        .b2 { width:380px;height:380px; background:radial-gradient(circle,rgba(219,39,119,.08) 0%,transparent 70%); bottom:-80px; right:-60px; animation-delay:-6s; }
        @keyframes drift {
          0%   { transform:translate(0,0) scale(1); }
          100% { transform:translate(30px,20px) scale(1.05); }
        }
        .chat-ambient::after {
          content:''; position:absolute; inset:0;
          background-image:
            linear-gradient(rgba(255,255,255,.016) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.016) 1px, transparent 1px);
          background-size: 48px 48px;
        }

        /* ── Header ── */
        .chat-header {
          position: relative; z-index: 10;
          padding: 20px 32px;
          background: rgba(12,12,16,.9);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }
        .chat-header-icon {
          width: 42px; height: 42px;
          border-radius: 12px;
          background: linear-gradient(135deg, var(--purple), var(--pink));
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; flex-shrink: 0;
          box-shadow: 0 4px 20px rgba(124,58,237,.3);
        }
        .chat-header-title {
          font-family: 'Bold', serif;
          font-size: 22px; font-weight: 500;
          color: var(--text); letter-spacing: .01em;
        }
        .chat-header-sub {
          font-size: 12px; color: var(--muted);
          font-weight: 300; margin-top: 2px;
        }
        .chat-header-status {
          margin-left: auto;
          display: flex; align-items: center; gap: 7px;
          font-size: 12px; color: var(--muted);
          font-weight: 300;
        }
        .status-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 8px rgba(52,211,153,.6);
          animation: pulse 2.5s ease-in-out infinite;
        }
        @keyframes pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:.6; transform:scale(.8); }
        }

        /* ── Messages ── */
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          max-width: 860px;
          margin: 0 auto;
          width: 100%;
          position: relative; z-index: 1;
          scroll-behavior: smooth;
        }
        .chat-messages::-webkit-scrollbar { width: 4px; }
        .chat-messages::-webkit-scrollbar-track { background: transparent; }
        .chat-messages::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,.08);
          border-radius: 100px;
        }

        /* Message row */
        .msg-row {
          display: flex;
          gap: 12px;
          animation: msgIn .35s cubic-bezier(.16,1,.3,1) both;
        }
        @keyframes msgIn {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .msg-row.user { flex-direction: row-reverse; }

        /* Avatar */
        .msg-avatar {
          width: 32px; height: 32px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; flex-shrink: 0;
          margin-top: 4px;
        }
        .msg-avatar.bot {
          background: linear-gradient(135deg, var(--purple), var(--pink));
          color: #fff; font-size: 14px;
        }
        .msg-avatar.user {
          background: rgba(255,255,255,.08);
          border: 1px solid var(--border);
          color: var(--muted);
          font-family: 'Bold', serif;
          font-size: 14px;
        }

        /* Bubble */
        .msg-bubble {
          max-width: 560px;
          padding: 14px 18px;
          border-radius: 14px;
          position: relative;
        }
        .msg-bubble.bot {
          background: var(--surface);
          border: 1px solid var(--border);
          border-top-left-radius: 4px;
          box-shadow: 0 4px 20px rgba(0,0,0,.2);
        }
        .msg-bubble.bot::before {
          content:'';
          position:absolute; top:0; left:12%; right:40%;
          height:1px;
          background:linear-gradient(90deg,transparent,rgba(124,58,237,.3),transparent);
        }
        .msg-bubble.user {
          background: linear-gradient(135deg, rgba(124,58,237,.25), rgba(124,58,237,.15));
          border: 1px solid rgba(124,58,237,.3);
          border-top-right-radius: 4px;
        }
        .msg-text {
          font-size: 14px;
          line-height: 1.7;
          font-weight: 300;
          color: var(--text);
        }
        .msg-time {
          font-size: 10.5px;
          color: var(--muted2);
          margin-top: 6px;
          display: block;
        }

        /* ── Typing indicator ── */
        .typing-bubble {
          display: flex; gap: 5px;
          align-items: center;
          padding: 14px 18px;
        }
        .typing-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--purple-light);
          opacity: .5;
          animation: typingBounce 1.2s ease-in-out infinite;
        }
        .typing-dot:nth-child(2) { animation-delay: .2s; }
        .typing-dot:nth-child(3) { animation-delay: .4s; }
        @keyframes typingBounce {
          0%,80%,100% { transform:translateY(0); opacity:.4; }
          40% { transform:translateY(-5px); opacity:1; }
        }

        /* ── Suggestions ── */
        .suggestions-wrap {
          max-width: 860px;
          margin: 0 auto;
          width: 100%;
          padding: 0 32px 24px;
          position: relative; z-index: 1;
        }
        .suggestions-label {
          font-size: 10px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted2);
          font-weight: 500;
          margin-bottom: 12px;
        }
        .suggestions-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        @media(max-width:600px) { .suggestions-grid { grid-template-columns:1fr; } }

        .suggestion-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 16px;
          background: rgba(18,18,26,.7);
          border: 1px solid var(--border);
          border-radius: 11px;
          color: var(--muted);
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 300;
          cursor: pointer;
          text-align: left;
          transition: border-color .2s, color .2s, background .2s, transform .15s;
        }
        .suggestion-btn:hover {
          border-color: rgba(124,58,237,.35);
          color: var(--text);
          background: rgba(124,58,237,.07);
          transform: translateY(-1px);
        }
        .suggestion-icon {
          font-size: 12px;
          color: var(--purple-light);
          opacity: .7;
          flex-shrink: 0;
        }

        /* ── Input area ── */
        .chat-input-area {
          position: relative; z-index: 10;
          border-top: 1px solid var(--border);
          background: rgba(12,12,16,.92);
          backdrop-filter: blur(20px);
          padding: 20px 32px 24px;
          flex-shrink: 0;
        }
        .chat-input-inner {
          max-width: 860px;
          margin: 0 auto;
        }
        .chat-input-row {
          display: flex;
          gap: 10px;
          align-items: flex-end;
        }
        .chat-input-wrap {
          flex: 1;
          position: relative;
        }
        .chat-input {
          width: 100%;
          padding: 13px 18px;
          background: rgba(255,255,255,.04);
          border: 1px solid var(--border);
          border-radius: 12px;
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 300;
          outline: none;
          transition: border-color .2s, background .2s, box-shadow .2s;
          resize: none;
        }
        .chat-input::placeholder { color: var(--muted2); }
        .chat-input:focus {
          border-color: rgba(124,58,237,.5);
          background: rgba(124,58,237,.04);
          box-shadow: 0 0 0 3px rgba(124,58,237,.08);
        }
        .chat-input:disabled { opacity: .5; cursor: not-allowed; }

        .chat-send-btn {
          width: 46px; height: 46px;
          border-radius: 12px;
          background: linear-gradient(135deg, var(--purple), #9333ea);
          border: none;
          color: #fff;
          font-size: 16px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 20px rgba(124,58,237,.35);
          transition: transform .15s, box-shadow .2s, opacity .2s;
        }
        .chat-send-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 28px rgba(124,58,237,.5);
        }
        .chat-send-btn:disabled { opacity: .45; cursor: not-allowed; transform: none; }

        .chat-input-hint {
          font-size: 11px;
          color: var(--muted2);
          margin-top: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .hint-dot {
          width: 4px; height: 4px; border-radius: 50%;
          background: var(--purple-light); opacity: .5;
        }

        /* Send arrow SVG */
        .send-arrow { width:18px; height:18px; }
      `}</style>

      <div className="chat-root">
        {/* Ambient */}
        <div className="chat-ambient">
          <div className="blob b1" />
          <div className="blob b2" />
        </div>

        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-icon">✦</div>
          <div>
            <div className="chat-header-title">AI Investment Assistant</div>
            <div className="chat-header-sub">Ask anything about your portfolio & markets</div>
          </div>
          <div className="chat-header-status">
            <div className="status-dot" />
            Online
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`msg-row ${msg.sender}`}>
              <div className={`msg-avatar ${msg.sender}`}>
                {msg.sender === "bot" ? "✦" : "A"}
              </div>
              <div className={`msg-bubble ${msg.sender}`}>
                <p className="msg-text">{msg.text}</p>
                <span className="msg-time">
                  {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="msg-row bot">
              <div className="msg-avatar bot">✦</div>
              <div className="msg-bubble bot">
                <div className="typing-bubble">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div className="suggestions-wrap">
            <div className="suggestions-label">Suggested questions</div>
            <div className="suggestions-grid">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  className="suggestion-btn"
                  onClick={() => {
                    setInput(s.text);
                    setMessages((prev) => [...prev, { sender: "user", text: s.text }]);
                  }}
                >
                  <span className="suggestion-icon">{s.icon}</span>
                  {s.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="chat-input-area">
          <div className="chat-input-inner">
            <form onSubmit={sendMessage} style={{ display: "contents" }}>
              <div className="chat-input-row">
                <div className="chat-input-wrap">
                  <input
                    className="chat-input"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about market trends, portfolio optimization, or specific stocks…"
                    disabled={loading}
                  />
                </div>
                <button
                  type="submit"
                  className="chat-send-btn"
                  disabled={loading || !input.trim()}
                >
                  <svg className="send-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>
              <div className="chat-input-hint">
                <div className="hint-dot" />
                Tip: Ask for specific investment advice or portfolio analysis
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
