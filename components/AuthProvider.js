"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Single source of auth truth for header/footer. `user === undefined`
// means "not known yet" — chrome renders a same-height placeholder
// instead of flashing the logged-out state.
const AuthContext = createContext({ user: undefined, clinic: null, refresh: () => {}, setUser: () => {} });

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const [clinic, setClinic] = useState(null);
  const pathname = usePathname();

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/auth/me", { cache: "no-store" });
      const d = await r.json();
      setUser(d.user || null);
      setClinic(d.clinic || null);
    } catch {
      setUser((u) => (u === undefined ? null : u));
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh, pathname]);

  return (
    <AuthContext.Provider value={{ user, clinic, refresh, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
