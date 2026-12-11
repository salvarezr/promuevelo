import { prisma } from "./prisma.js";

export function listarBannersActivos() {
  return prisma.banner.findMany({ where: { activo: true }, orderBy: { orden: "asc" } });
}

export function listarTodosLosBanners() {
  return prisma.banner.findMany({ orderBy: { orden: "asc" } });
}

export function buscarBanner(id: string) {
  return prisma.banner.findUnique({ where: { id } });
}

export async function crearBanner(data: {
  titulo: string;
  subtitulo?: string;
  cta_texto: string;
  cta_link: string;
}) {
  const ultimo = await prisma.banner.findFirst({ orderBy: { orden: "desc" } });
  return prisma.banner.create({
    data: { ...data, orden: (ultimo?.orden ?? -1) + 1 },
  });
}

export function actualizarBanner(
  id: string,
  data: { titulo?: string; subtitulo?: string; cta_texto?: string; cta_link?: string; activo?: boolean },
) {
  return prisma.banner.update({ where: { id }, data });
}

export function actualizarImagenBanner(id: string, url: string) {
  return prisma.banner.update({ where: { id }, data: { imagen_url: url } });
}

export function eliminarBanner(id: string) {
  return prisma.banner.delete({ where: { id } });
}

export async function moverBanner(id: string, direccion: "arriba" | "abajo") {
  const banners = await prisma.banner.findMany({ orderBy: { orden: "asc" } });
  const index = banners.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const otroIndex = direccion === "arriba" ? index - 1 : index + 1;
  if (otroIndex < 0 || otroIndex >= banners.length) return banners;

  const actual = banners[index];
  const otro = banners[otroIndex];

  await prisma.$transaction([
    prisma.banner.update({ where: { id: actual.id }, data: { orden: otro.orden } }),
    prisma.banner.update({ where: { id: otro.id }, data: { orden: actual.orden } }),
  ]);

  return listarTodosLosBanners();
}
