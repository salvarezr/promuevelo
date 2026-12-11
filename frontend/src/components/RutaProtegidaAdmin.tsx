import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export function RutaProtegidaAdmin({ children }: { children: ReactNode }) {
  const { autenticado } = useAdminAuth();

  if (!autenticado) return <Navigate to="/admin/login" replace />;

  return <>{children}</>;
}
