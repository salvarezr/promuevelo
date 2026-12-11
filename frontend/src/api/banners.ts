import { api } from "./client";
import { getAdminToken } from "./admin";
import type { Banner } from "./types";

function adminAuthHeader() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getBanners() {
  const { data } = await api.get<Banner[]>("/banners");
  return data;
}

export async function getBannersAdmin() {
  const { data } = await api.get<Banner[]>("/admin/banners", { headers: adminAuthHeader() });
  return data;
}

export async function crearBanner(datos: {
  titulo: string;
  subtitulo?: string;
  cta_texto: string;
  cta_link: string;
}) {
  const { data } = await api.post<Banner>("/admin/banners", datos, { headers: adminAuthHeader() });
  return data;
}

export async function actualizarBanner(
  id: string,
  datos: Partial<{ titulo: string; subtitulo: string; cta_texto: string; cta_link: string; activo: boolean }>,
) {
  const { data } = await api.put<Banner>(`/admin/banners/${id}`, datos, { headers: adminAuthHeader() });
  return data;
}

export async function subirImagenBanner(id: string, archivo: File) {
  const formData = new FormData();
  formData.append("file", archivo);
  const { data } = await api.put<Banner>(`/admin/banners/${id}/imagen`, formData, {
    headers: adminAuthHeader(),
  });
  return data;
}

export async function eliminarBanner(id: string) {
  await api.delete(`/admin/banners/${id}`, { headers: adminAuthHeader() });
}

export async function moverBanner(id: string, direccion: "arriba" | "abajo") {
  const { data } = await api.post<Banner[]>(
    `/admin/banners/${id}/mover`,
    { direccion },
    { headers: adminAuthHeader() },
  );
  return data;
}
