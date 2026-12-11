import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useNegocioAuth } from "../context/NegocioAuthContext";

export function RutaProtegidaNegocio({ children }: { children: ReactNode }) {
  const { negocio, cargando } = useNegocioAuth();

  if (cargando) return <div className="mx-auto max-w-5xl px-6 py-12">Cargando…</div>;
  if (!negocio) return <Navigate to="/panel/login" replace />;

  return <>{children}</>;
}
