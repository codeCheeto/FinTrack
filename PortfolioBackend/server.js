const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
// const yahooFinance = require("yahoo-finance2").default;
// import YahooFinance from "yahoo-finance2";
// const yahooFinance = new YahooFinance();

const YahooFinance = require("yahoo-finance2").default;
yahooFinance = new YahooFinance();

const app = express();
app.use(cors());
app.use(express.json());

// File paths
const USERS_FILE = path.join(__dirname, "data", "users.json");
const NIFTY50_FILE = path.join(__dirname, "data", "nifty50.json");

// Helpers
const readUsers = () => JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
const writeUsers = (data) =>
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
const readNifty = () => JSON.parse(fs.readFileSync(NIFTY50_FILE, "utf8"));

// POST /api/register  { email, password }
app.post("/api/register", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required." });
  const users = readUsers();
  if (users[email])
    return res.status(409).json({ error: "User already exists." });
  users[email] = { email, password, holdings: [] };
  writeUsers(users);
  res.json({ message: "Registered successfully." });
});

// POST /api/login  { email, password }
// Upserts user so any email/password is accepted and stored
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required." });
  const users = readUsers();
  if (!users[email]) {
    // Auto-register new user
    users[email] = { email, password, holdings: [] };
    writeUsers(users);
  }
  const user = users[email];
  res.json({ email: user.email, holdings: user.holdings });
});

// GET /api/holdings?email=user@example.com
app.get("/api/holdings", (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: "Email is required." });
  const users = readUsers();
  const user = users[email];
  if (!user) return res.status(404).json({ error: "User not found." });
  const nifty = readNifty();
  const priceMap = Object.fromEntries(nifty.map((s) => [s.symbol, s]));
  const enriched = user.holdings.map((h) => {
    const master = priceMap[h.symbol] || {};
    const currentPrice = master.price || h.buyPrice;
    const currentValue = currentPrice * h.shares;
    const investedValue = h.buyPrice * h.shares;
    return {
      ...h,
      name: master.name || h.symbol,
      sector: master.sector || "Unknown",
      currentPrice,
      currentValue,
      investedValue,
      pnl: currentValue - investedValue,
      pnlPct: (((currentValue - investedValue) / investedValue) * 100).toFixed(
        2,
      ),
    };
  });
  res.json(enriched);
});

// POST /api/holdings  { email, symbol, shares, buyPrice }
app.post("/api/holdings", (req, res) => {
  const { email, symbol, shares, buyPrice } = req.body;
  if (!email || !symbol || !shares || !buyPrice)
    return res
      .status(400)
      .json({ error: "email, symbol, shares and buyPrice are required." });
  const nifty = readNifty();
  const valid = nifty.find((s) => s.symbol === symbol.toUpperCase());
  if (!valid)
    return res
      .status(400)
      .json({ error: `${symbol} is not a Nifty 50 stock.` });
  const users = readUsers();
  if (!users[email]) return res.status(404).json({ error: "User not found." });
  const existing = users[email].holdings.findIndex(
    (h) => h.symbol === symbol.toUpperCase(),
  );
  if (existing >= 0) {
    users[email].holdings[existing].shares = Number(shares);
    users[email].holdings[existing].buyPrice = Number(buyPrice);
  } else {
    users[email].holdings.push({
      symbol: symbol.toUpperCase(),
      shares: Number(shares),
      buyPrice: Number(buyPrice),
    });
  }
  writeUsers(users);
  res.json({ message: "Holding saved.", holdings: users[email].holdings });
});

// DELETE /api/holdings  { email, symbol }
app.delete("/api/holdings", (req, res) => {
  const { email, symbol } = req.body;
  if (!email || !symbol)
    return res.status(400).json({ error: "email and symbol are required." });
  const users = readUsers();
  if (!users[email]) return res.status(404).json({ error: "User not found." });
  users[email].holdings = users[email].holdings.filter(
    (h) => h.symbol !== symbol.toUpperCase(),
  );
  writeUsers(users);
  res.json({ message: "Holding removed.", holdings: users[email].holdings });
});

// GET /api/stocks
app.get("/api/stocks", (_req, res) => {
  res.json(readNifty());
});

// GET /api/market — live Nifty50, Sensex, top movers, sector data via yahoo-finance2
app.get("/api/market", async (_req, res) => {
  try {
    const indexSymbols = ["^NSEI", "^BSESN", "^NSEBANK", "^CNXIT"];
    const niftyMaster = readNifty();
    const stockSymbols = niftyMaster.slice(0, 25).map((s) => `${s.symbol}.NS`);
    const allSymbols = [...indexSymbols, ...stockSymbols];

    // Fetch all quotes in one call
    const results = await yahooFinance.quote(
      allSymbols,
      {},
      { validateResult: false },
    );
    const quotes = Array.isArray(results) ? results : [results];

    const getQ = (sym) => quotes.find((q) => q && q.symbol === sym);

    // ── Indices ──────────────────────────────────────────────────────────────
    const indices = [
      { name: "Nifty 50", symbol: "^NSEI" },
      { name: "Sensex", symbol: "^BSESN" },
      { name: "Nifty Bank", symbol: "^NSEBANK" },
      { name: "Nifty IT", symbol: "^CNXIT" },
    ].map(({ name, symbol }) => {
      const q = getQ(symbol);
      const price = q?.regularMarketPrice ?? 0;
      const change = q?.regularMarketChangePercent ?? 0;
      return {
        name,
        value:
          price > 0
            ? price.toLocaleString("en-IN", { maximumFractionDigits: 2 })
            : "N/A",
        change: Math.abs(parseFloat(change.toFixed(2))),
        up: change >= 0,
      };
    });

    // ── Top movers from Nifty stocks ─────────────────────────────────────────
    const stockQuotes = quotes
      .filter((q) => q && q.symbol && q.symbol.endsWith(".NS"))
      .map((q) => {
        const chg = q.regularMarketChangePercent ?? 0;
        return {
          symbol: q.symbol.replace(".NS", ""),
          name: q.shortName || q.displayName || q.symbol.replace(".NS", ""),
          price: `₹${(q.regularMarketPrice ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
          changeVal: chg,
          change: parseFloat(chg.toFixed(2)),
          up: chg >= 0,
        };
      })
      .sort((a, b) => Math.abs(b.changeVal) - Math.abs(a.changeVal));

    // ── Sector performance ────────────────────────────────────────────────────
    const sectorMap = {};
    stockQuotes.forEach((sq) => {
      const master = niftyMaster.find((n) => n.symbol === sq.symbol);
      if (!master) return;
      if (!sectorMap[master.sector]) sectorMap[master.sector] = [];
      sectorMap[master.sector].push(sq.changeVal);
    });
    const sectorPerf = Object.entries(sectorMap)
      .map(([name, vals]) => ({
        name,
        change: parseFloat(
          (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2),
        ),
      }))
      .sort((a, b) => b.change - a.change);

    res.json({ indices, topMovers: stockQuotes.slice(0, 10), sectorPerf });
  } catch (err) {
    console.error("Market fetch error:", err.message);
    res
      .status(500)
      .json({ error: "Failed to fetch market data: " + err.message });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () =>
  console.log("Server running on http://localhost:" + PORT),
);
