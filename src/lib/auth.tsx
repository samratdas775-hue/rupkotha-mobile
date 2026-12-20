import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api, clearToken, getToken, setToken } from "./api";

type User = {
  id: string;
  email: string;
  name?: string | null;
  role?: string;
  profileId?: string | null;
};

type AuthState = {
  user: User | null;
  profile: any | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      setUser(null);
      setProfile(null);
      setReady(true);
      return;
    }
    try {
      const data = await api<{ user: User | null; profile: any | null }>("/api/auth/me");
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      await clearToken();
      setUser(null);
      setProfile(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // Defer so the initial async session restore isn't a synchronous setState in an effect.
    const id = setTimeout(() => { refresh(); }, 0);
    return () => clearTimeout(id);
  }, [refresh]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const data = await api<{ token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        anonymous: true,
      } as any);
      await setToken(data.token);
      setUser(data.user);
      await refresh();
    },
    [refresh]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const data = await api<{ token: string; user: User }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        anonymous: true,
      } as any);
      await setToken(data.token);
      setUser(data.user);
      await refresh();
    },
    [refresh]
  );

  const signOut = useCallback(async () => {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {}
    await clearToken();
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, ready, signIn, register, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
