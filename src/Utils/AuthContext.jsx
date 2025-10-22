import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      if (!userData) throw new Error("No user data");
      setUser(userData);
    } catch (err) {
      console.error("Auth load failed:", err);
      logout();
    }
  }, [token]);

  const login = (newToken, userData) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    navigate("/");
  };

  const logout = () => {
    ["token", "user", "cart"].forEach((k) => localStorage.removeItem(k));
    setToken(null);
    setUser(null);
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
