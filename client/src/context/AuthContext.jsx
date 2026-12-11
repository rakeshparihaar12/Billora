import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("billora_token"));
  const [shop, setShop] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("billora_shop"));
    } catch {
      return null;
    }
  });

  const saveSession = (t, s) => {
    localStorage.setItem("billora_token", t);
    localStorage.setItem("billora_shop", JSON.stringify(s));
    setToken(t);
    setShop(s);
  };

  // settings save ke baad sidebar ka naam turant badle
  const updateShop = (s) => {
    localStorage.setItem("billora_shop", JSON.stringify(s));
    setShop(s);
  };

  const logout = () => {
    localStorage.removeItem("billora_token");
    localStorage.removeItem("billora_shop");
    setToken(null);
    setShop(null);
  };

  return (
    <AuthContext.Provider value={{ token, shop, saveSession, updateShop, logout }}>
      {children}
    </AuthContext.Provider>
  );
}