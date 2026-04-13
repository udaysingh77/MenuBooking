import { createContext, useContext, useState, useCallback } from 'react';
import { loginStaff as loginAPI } from '../api/client.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'restorent-auth-token';
const USER_KEY = 'restorent-auth-user';

function getStoredToken() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    // Decode JWT payload to check expiry
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken);
  const [username, setUsername] = useState(
    () => localStorage.getItem(USER_KEY) || ''
  );

  const login = useCallback(async (user, password) => {
    const data = await loginAPI(user, password);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, data.username);
    setToken(data.token);
    setUsername(data.username);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUsername('');
  }, []);

  const value = {
    token,
    username,
    isAuthenticated: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
