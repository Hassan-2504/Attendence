import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import type { User } from "../types";
import { authService } from "../services/authService";
import { isTokenExpired } from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User, expiration: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    authService.logout();
    localStorage.removeItem('tokenExpiration');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    // Check for existing session
    const storedToken = authService.getToken();
    const storedUser = authService.getStoredUser();

    if (storedToken && storedUser) {
      // Check if token is expired
      if (isTokenExpired()) {
        logout();
      } else {
        setToken(storedToken);
        setUser(storedUser);
      }
    }
    setIsLoading(false);
  }, [logout]);

  // Set up interval to check token expiration
  useEffect(() => {
    if (!token) return;

    const checkExpiration = () => {
      if (isTokenExpired()) {
        logout();
        window.location.href = '/login';
      }
    };

    // Check every minute
    const interval = setInterval(checkExpiration, 60000);

    return () => clearInterval(interval);
  }, [token, logout]);

  const login = (newToken: string, newUser: User, expiration: string) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    localStorage.setItem("tokenExpiration", expiration);
    setToken(newToken);
    setUser(newUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token && !isTokenExpired(),
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
