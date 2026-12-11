import { api } from "./client";
import type { Compra, Negocio } from "./types";

const TOKEN_KEY = "promuevelo_admin_token";

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function guardarAdminToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function borrarAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function adminAuthHeader() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function loginAdmin(email: string, password: string) {
  const { data } = await api.post<{ token: string }>("/admin/login", { email, password });
  guardarAdminToken(data.token);
}

export async function getNegociosPendientes() {
  const { data } = await api.get<Negocio[]>("/admin/negocios-pendientes", {
    headers: adminAuthHeader(),
  });
  return data;
}

export async function aprobarNegocio(id: string) {
  const { data } = await api.post<{ id: string; verificado: boolean }>(
    `/admin/negocios/${id}/aprobar`,
    {},
    { headers: adminAuthHeader() },
  );
  return data;
}

export async function getTodasLasCompras() {
  const { data } = await api.get<Compra[]>("/admin/compras", { headers: adminAuthHeader() });
  return data;
}
