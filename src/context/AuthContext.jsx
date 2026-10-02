import { createContext, useContext, useState } from 'react';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('omnyx_admin_token'));
  const login = t => { localStorage.setItem('omnyx_admin_token', t); setToken(t); };
  const logout = () => { localStorage.removeItem('omnyx_admin_token'); setToken(null); };
  return <Ctx.Provider value={{ token, login, logout }}>{children}</Ctx.Provider>;
}
