import { api } from "./client";
import type { Negocio } from "./types";

const TOKEN_KEY = "promuevelo_negocio_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function guardarToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function borrarToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function authHeader() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  ciudad_id: string;
  categoria_id: string;
  telefono?: string;
  direccion?: string;
}

export async function registrarNegocio(datos: DatosRegistro) {
  const { data } = await api.post<{ token: string; negocio: Negocio }>("/auth/registro", datos);
  guardarToken(data.token);
  return data.negocio;
}

export async function loginNegocio(email: string, password: string) {
  const { data } = await api.post<{ token: string; negocio: Negocio }>("/auth/login", {
    email,
    password,
  });
  guardarToken(data.token);
  return data.negocio;
}
