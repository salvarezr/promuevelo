import type { FastifyReply, FastifyRequest } from "fastify";
import {
  actualizarBanner,
  actualizarImagenBanner,
  buscarBanner,
  crearBanner,
  eliminarBanner,
  listarBannersActivos,
  listarTodosLosBanners,
  moverBanner,
} from "../services/bannerService.js";
import { esImagenValida, eliminarImagen, guardarImagen } from "../services/uploadService.js";

export async function bannersPublicos(_request: FastifyRequest, reply: FastifyReply) {
  const banners = await listarBannersActivos();
  return reply.send(banners);
}

export async function bannersAdmin(_request: FastifyRequest, reply: FastifyReply) {
  const banners = await listarTodosLosBanners();
  return reply.send(banners);
}

export async function crearBannerAdmin(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as {
    titulo?: string;
    subtitulo?: string;
    cta_texto?: string;
    cta_link?: string;
  };

  if (!body.titulo || !body.cta_texto || !body.cta_link) {
    return reply.code(400).send({ error: "titulo, cta_texto y cta_link son obligatorios" });
  }

  const banner = await crearBanner({
    titulo: body.titulo,
    subtitulo: body.subtitulo,
    cta_texto: body.cta_texto,
    cta_link: body.cta_link,
  });
  return reply.code(201).send(banner);
}

export async function actualizarBannerAdmin(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const body = request.body as {
    titulo?: string;
    subtitulo?: string;
    cta_texto?: string;
    cta_link?: string;
    activo?: boolean;
  };

  const banner = await actualizarBanner(id, body);
  return reply.send(banner);
}

export async function subirImagenBannerAdmin(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const banner = await buscarBanner(id);
  if (!banner) return reply.code(404).send({ error: "Banner no encontrado" });

  const archivo = await request.file();
  if (!archivo) return reply.code(400).send({ error: "Debes adjuntar una imagen" });
  if (!esImagenValida(archivo.mimetype)) {
    return reply.code(400).send({ error: "Formato de imagen no soportado (usa JPG, PNG, WEBP o GIF)" });
  }

  const url = await guardarImagen(archivo);
  await eliminarImagen(banner.imagen_url);
  const actualizado = await actualizarImagenBanner(id, url);
  return reply.send(actualizado);
}

export async function eliminarBannerAdmin(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const banner = await buscarBanner(id);
  if (!banner) return reply.code(404).send({ error: "Banner no encontrado" });

  await eliminarImagen(banner.imagen_url);
  await eliminarBanner(id);
  return reply.send({ id });
}

export async function moverBannerAdmin(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const body = request.body as { direccion?: "arriba" | "abajo" };

  if (body.direccion !== "arriba" && body.direccion !== "abajo") {
    return reply.code(400).send({ error: "direccion debe ser 'arriba' o 'abajo'" });
  }

  const banners = await moverBanner(id, body.direccion);
  if (!banners) return reply.code(404).send({ error: "Banner no encontrado" });
  return reply.send(banners);
}
