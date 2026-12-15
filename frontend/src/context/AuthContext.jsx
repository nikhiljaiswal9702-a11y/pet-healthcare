import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem(TOKEN_KEY)); // persistent login

  const clear = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi.me().then((r) => setUser(r.data.data)).catch(clear).finally(() => setLoading(false));
  }, [clear]);

  useEffect(() => {
    window.addEventListener('auth:logout', clear);
    return () => window.removeEventListener('auth:logout', clear);
  }, [clear]);

  const startSession = (res) => {
    const { token, user: u } = res.data.data;
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
    return u;
  };
  const login = async (creds) => startSession(await authApi.login(creds));
  const register = async (data) => startSession(await authApi.register(data));
  const resetPassword = async (token, pw) => startSession(await authApi.reset(token, pw));
  const logout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    clear();
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
