import { api } from "./client";
import { authHeader } from "./auth";
import type { Compra, PlanActual } from "./types";

export type Modalidad = "mensual" | "anual" | "bajo_demanda";

export interface Facturacion {
  plan_actual: PlanActual;
  dias_restantes: number;
}

export async function crearCompra(modalidad: Modalidad, fechas?: string[]) {
  const { data } = await api.post<Compra>(
    "/negocios/me/compras",
    { modalidad, fechas },
    { headers: authHeader() },
  );
  return data;
}

export async function getMisCompras() {
  const { data } = await api.get<Compra[]>("/negocios/me/compras", { headers: authHeader() });
  return data;
}

export async function getFacturacion() {
  const { data } = await api.get<Facturacion>("/negocios/me/facturacion", { headers: authHeader() });
  return data;
}

export async function cancelarSuscripcion() {
  const { data } = await api.post<Facturacion>(
    "/negocios/me/cancelar-suscripcion",
    {},
    { headers: authHeader() },
  );
  return data;
}
