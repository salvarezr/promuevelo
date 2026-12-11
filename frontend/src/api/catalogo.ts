import { api } from "./client";
import type { Categoria, Ciudad } from "./types";

export async function getCategorias() {
  const { data } = await api.get<Categoria[]>("/categorias");
  return data;
}

export async function getCiudades() {
  const { data } = await api.get<Ciudad[]>("/ciudades");
  return data;
}
