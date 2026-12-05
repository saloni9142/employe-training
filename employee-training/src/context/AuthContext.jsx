import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

const getSavedUser = () => {
  const saved =
    localStorage.getItem("user") || sessionStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getSavedUser);

  const login = (userData, token, rememberMe = false) => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("token", token);
    storage.setItem("user", JSON.stringify(userData));

    setUser(userData);
  };

  const updateUser = (userData) => {
    setUser(userData);
    if (localStorage.getItem("token")) {
      localStorage.setItem("user", JSON.stringify(userData));
    } else if (sessionStorage.getItem("token")) {
      sessionStorage.setItem("user", JSON.stringify(userData));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUser, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
