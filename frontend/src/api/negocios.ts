import { api } from "./client";
import { authHeader } from "./auth";
import type { EnlaceNegocio, FotoNegocio, Horario, Negocio, NegocioMapa, Plataforma } from "./types";

export interface FiltrosBusqueda {
  categoriaId?: string;
  q?: string;
  abiertoAhora?: boolean;
}

export async function buscarNegocios(filtros: FiltrosBusqueda) {
  const { data } = await api.get<Negocio[]>("/negocios", {
    params: {
      categoria_id: filtros.categoriaId || undefined,
      q: filtros.q || undefined,
      abierto_ahora: filtros.abiertoAhora ? "true" : undefined,
    },
  });
  return data;
}

export async function getNovedadesDeHoy() {
  const { data } = await api.get<Negocio[]>("/negocios/novedades");
  return data;
}

export async function getNegociosParaMapa() {
  const { data } = await api.get<NegocioMapa[]>("/negocios/mapa");
  return data;
}

export async function getFichaPublica(id: string) {
  const { data } = await api.get<Negocio>(`/negocios/${id}`);
  return data;
}

export async function getFichaPropia() {
  const { data } = await api.get<Negocio>("/negocios/me", { headers: authHeader() });
  return data;
}

export async function actualizarFichaPropia(cambios: {
  nombre?: string;
  descripcion?: string;
  direccion?: string;
  telefono?: string;
  categoria_id?: string;
}) {
  const { data } = await api.put<Negocio>("/negocios/me", cambios, { headers: authHeader() });
  return data;
}

export async function actualizarHorariosPropios(
  horarios: { dia_semana: number; hora_apertura: string; hora_cierre: string }[],
) {
  const { data } = await api.put<Horario[]>(
    "/negocios/me/horarios",
    { horarios },
    { headers: authHeader() },
  );
  return data;
}

export async function actualizarEnlacesPropios(enlaces: { plataforma: Plataforma; url: string }[]) {
  const { data } = await api.put<EnlaceNegocio[]>(
    "/negocios/me/enlaces",
    { enlaces },
    { headers: authHeader() },
  );
  return data;
}

function formDataConArchivo(archivo: File) {
  const formData = new FormData();
  formData.append("file", archivo);
  return formData;
}

export async function subirLogo(archivo: File) {
  const { data } = await api.put<{ logo_url: string }>(
    "/negocios/me/logo",
    formDataConArchivo(archivo),
    { headers: authHeader() },
  );
  return data.logo_url;
}

export async function borrarLogo() {
  await api.delete("/negocios/me/logo", { headers: authHeader() });
}

export async function subirBanner(archivo: File) {
  const { data } = await api.put<{ banner_url: string }>(
    "/negocios/me/banner",
    formDataConArchivo(archivo),
    { headers: authHeader() },
  );
  return data.banner_url;
}

export async function borrarBanner() {
  await api.delete("/negocios/me/banner", { headers: authHeader() });
}

export async function subirFoto(archivo: File) {
  const { data } = await api.post<FotoNegocio>(
    "/negocios/me/fotos",
    formDataConArchivo(archivo),
    { headers: authHeader() },
  );
  return data;
}

export async function borrarFoto(fotoId: string) {
  await api.delete(`/negocios/me/fotos/${fotoId}`, { headers: authHeader() });
}
