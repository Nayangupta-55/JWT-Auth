import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setUnauthorizedHandler } from "./api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

// Reads the "exp" claim (seconds since epoch) from the JWT payload.
function isExpired(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(base64));
    return !exp || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function readStored() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if (token && user && !isExpired(token)) return { token, user };
  } catch { /* storage blocked or corrupted: treat as signed out */ }
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  return { token: null, user: null };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStored);

  const login = useCallback(({ token, user }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setSession({ token, user });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSession({ token: null, user: null });
  }, []);

  // If the server ever answers 401, drop the session. Route guards then redirect to /login.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  // Catch tokens that expire while the tab is open.
  useEffect(() => {
    if (!session.token) return;
    const id = setInterval(() => {
      if (isExpired(session.token)) logout();
    }, 15000);
    return () => clearInterval(id);
  }, [session.token, logout]);

  const value = useMemo(() => ({ ...session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
