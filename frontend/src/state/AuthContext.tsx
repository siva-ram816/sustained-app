import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../lib/api";

export type AppRole = "USER" | "ADMIN";

export type AppUser = {
  id: string;
  email: string;
  name?: string | null;
  role: AppRole;
};

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  login: (token: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const token = useMemo(() => {
    try {
      return localStorage.getItem("token");
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        if (!token) {
          if (!cancelled) setUser(null);
          return;
        }
        const me = await api.get<AppUser>("/me");
        if (!cancelled) setUser(me.data);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = (newToken: string) => {
    localStorage.setItem("token", newToken);
    // Fetching user is handled by the next render after token is updated.
    // We force a reload to keep state consistent quickly.
    window.location.reload();
  };

  const logout = () => {
    try {
      localStorage.removeItem("token");
    } catch {
      // ignore
    }
    setUser(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      logout,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

