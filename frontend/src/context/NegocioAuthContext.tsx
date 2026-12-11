import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { borrarToken, getToken, loginNegocio, registrarNegocio } from "../api/auth";
import type { DatosRegistro } from "../api/auth";
import { getFichaPropia } from "../api/negocios";
import type { Negocio } from "../api/types";

interface NegocioAuthValue {
  negocio: Negocio | null;
  cargando: boolean;
  login: (email: string, password: string) => Promise<void>;
  registro: (datos: DatosRegistro) => Promise<void>;
  logout: () => void;
  recargar: () => Promise<void>;
}

const NegocioAuthContext = createContext<NegocioAuthValue | null>(null);

export function NegocioAuthProvider({ children }: { children: ReactNode }) {
  const [negocio, setNegocio] = useState<Negocio | null>(null);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    if (!getToken()) {
      setNegocio(null);
      setCargando(false);
      return;
    }
    try {
      const datos = await getFichaPropia();
      setNegocio(datos);
    } catch {
      borrarToken();
      setNegocio(null);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const login = useCallback(async (email: string, password: string) => {
    const datos = await loginNegocio(email, password);
    setNegocio(datos);
  }, []);

  const registro = useCallback(async (datos: DatosRegistro) => {
    const negocioCreado = await registrarNegocio(datos);
    setNegocio(negocioCreado);
  }, []);

  const logout = useCallback(() => {
    borrarToken();
    setNegocio(null);
  }, []);

  return (
    <NegocioAuthContext.Provider value={{ negocio, cargando, login, registro, logout, recargar }}>
      {children}
    </NegocioAuthContext.Provider>
  );
}

export function useNegocioAuth() {
  const ctx = useContext(NegocioAuthContext);
  if (!ctx) throw new Error("useNegocioAuth debe usarse dentro de NegocioAuthProvider");
  return ctx;
}
