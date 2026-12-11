import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";
import { borrarAdminToken, getAdminToken, loginAdmin as loginAdminApi } from "../api/admin";

interface AdminAuthValue {
  autenticado: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [autenticado, setAutenticado] = useState(() => Boolean(getAdminToken()));

  const login = useCallback(async (email: string, password: string) => {
    await loginAdminApi(email, password);
    setAutenticado(true);
  }, []);

  const logout = useCallback(() => {
    borrarAdminToken();
    setAutenticado(false);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ autenticado, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth debe usarse dentro de AdminAuthProvider");
  return ctx;
}
