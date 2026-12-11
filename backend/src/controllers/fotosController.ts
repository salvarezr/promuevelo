import type { FastifyReply, FastifyRequest } from "fastify";
import {
  actualizarBanner,
  actualizarLogo,
  agregarFoto,
  buscarFoto,
  buscarPlanYArchivos,
  eliminarBanner,
  eliminarFoto,
  eliminarLogo,
} from "../services/negocioService.js";
import { eliminarImagen, esImagenValida, guardarImagen } from "../services/uploadService.js";

function negocioIdDesdeToken(request: FastifyRequest) {
  const user = request.user as { negocioId?: string };
  return user.negocioId as string;
}

async function exigirPlanPagado(request: FastifyRequest, reply: FastifyReply) {
  const negocio = await buscarPlanYArchivos(negocioIdDesdeToken(request));
  if (!negocio) {
    reply.code(404).send({ error: "Negocio no encontrado" });
    return null;
  }
  if (negocio.plan_actual === "free") {
    reply.code(403).send({ error: "Esta función requiere un plan pagado" });
    return null;
  }
  return negocio;
}

async function recibirImagen(request: FastifyRequest, reply: FastifyReply) {
  const archivo = await request.file();
  if (!archivo) {
    reply.code(400).send({ error: "Debes adjuntar una imagen" });
    return null;
  }
  if (!esImagenValida(archivo.mimetype)) {
    reply.code(400).send({ error: "Formato de imagen no soportado (usa JPG, PNG, WEBP o GIF)" });
    return null;
  }
  return guardarImagen(archivo);
}

export async function subirLogo(request: FastifyRequest, reply: FastifyReply) {
  const negocio = await exigirPlanPagado(request, reply);
  if (!negocio) return;

  const url = await recibirImagen(request, reply);
  if (!url) return;

  await eliminarImagen(negocio.logo_url);
  const actualizado = await actualizarLogo(negocioIdDesdeToken(request), url);
  return reply.send({ logo_url: actualizado.logo_url });
}

export async function borrarLogo(request: FastifyRequest, reply: FastifyReply) {
  const negocioId = negocioIdDesdeToken(request);
  const negocio = await buscarPlanYArchivos(negocioId);
  if (negocio?.logo_url) await eliminarImagen(negocio.logo_url);
  await eliminarLogo(negocioId);
  return reply.send({ logo_url: null });
}

export async function subirBanner(request: FastifyRequest, reply: FastifyReply) {
  const negocio = await exigirPlanPagado(request, reply);
  if (!negocio) return;

  const url = await recibirImagen(request, reply);
  if (!url) return;

  await eliminarImagen(negocio.banner_url);
  const actualizado = await actualizarBanner(negocioIdDesdeToken(request), url);
  return reply.send({ banner_url: actualizado.banner_url });
}

export async function borrarBanner(request: FastifyRequest, reply: FastifyReply) {
  const negocioId = negocioIdDesdeToken(request);
  const negocio = await buscarPlanYArchivos(negocioId);
  if (negocio?.banner_url) await eliminarImagen(negocio.banner_url);
  await eliminarBanner(negocioId);
  return reply.send({ banner_url: null });
}

export async function subirFoto(request: FastifyRequest, reply: FastifyReply) {
  const negocio = await exigirPlanPagado(request, reply);
  if (!negocio) return;

  const url = await recibirImagen(request, reply);
  if (!url) return;

  const foto = await agregarFoto(negocioIdDesdeToken(request), url);
  return reply.code(201).send(foto);
}

export async function borrarFoto(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const negocioId = negocioIdDesdeToken(request);

  const foto = await buscarFoto(id, negocioId);
  if (!foto) return reply.code(404).send({ error: "Foto no encontrada" });

  await eliminarImagen(foto.url);
  await eliminarFoto(id);
  return reply.send({ id });
}
