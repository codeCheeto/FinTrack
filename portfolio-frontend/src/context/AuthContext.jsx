import { createContext, useState } from "react";

export const AuthContext = createContext();

const API = "http://localhost:5001/api";

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userHoldings, setUserHoldings] = useState([]);
  const [authError, setAuthError] = useState("");

  // Derive display name: everything before the @ symbol
  const displayName = userEmail ? userEmail.split("@")[0] : "User";

  // ── Register ────────────────────────────────────────────────────────────────
  const register = async (email, password) => {
    setAuthError("");
    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) { setAuthError(data.error); return false; }
    return true;
  };

  // ── Login — upserts user on backend, accepts any email/password ─────────────
  const login = async (email, password) => {
    setAuthError("");
    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsAuthenticated(true);
        setUserEmail(email);
        setUserHoldings(data.holdings || []);
        return true;
      }
    } catch (e) {
      // Backend not reachable — still let user in (bypass mode)
    }
    // Fallback: let any email/password in even if backend is down
    setIsAuthenticated(true);
    setUserEmail(email);
    setUserHoldings([]);
    return true;
  };

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = () => {
    setIsAuthenticated(false);
    setUserEmail("");
    setUserHoldings([]);
    setAuthError("");
  };

  // ── Refresh holdings from server ────────────────────────────────────────────
  const refreshHoldings = async () => {
    if (!userEmail) return;
    try {
      const res = await fetch(`${API}/holdings?email=${encodeURIComponent(userEmail)}`);
      const data = await res.json();
      if (res.ok) setUserHoldings(data);
    } catch (e) { /* ignore */ }
  };

  // ── Add holding ──────────────────────────────────────────────────────────────
  const addHolding = async (symbol, shares, buyPrice) => {
    if (!userEmail) return false;
    try {
      const res = await fetch(`${API}/holdings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, symbol, shares, buyPrice }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshHoldings();
        return true;
      }
      return false;
    } catch (e) { return false; }
  };

  // ── Remove holding ───────────────────────────────────────────────────────────
  const removeHolding = async (symbol) => {
    if (!userEmail) return false;
    try {
      const res = await fetch(`${API}/holdings`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, symbol }),
      });
      if (res.ok) {
        await refreshHoldings();
        return true;
      }
      return false;
    } catch (e) { return false; }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        userEmail,
        displayName,
        userHoldings,
        authError,
        login,
        logout,
        register,
        refreshHoldings,
        addHolding,
        removeHolding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
