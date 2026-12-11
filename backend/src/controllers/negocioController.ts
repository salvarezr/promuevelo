import type { FastifyReply, FastifyRequest } from "fastify";
import type { Plataforma } from "@prisma/client";
import {
  actualizarCoordenadas,
  actualizarFicha,
  buscarFichaPropia,
  buscarFichaPublica,
  buscarPublico,
  listarNegociosParaMapa,
  listarNovedadesHoy,
  registrarVista,
  reemplazarEnlaces,
  reemplazarHorarios,
} from "../services/negocioService.js";
import { esDiaSemanaValido, esHoraValida, esPlataformaValida } from "../services/validation.js";
import { geocodificarDireccion } from "../services/geocodingService.js";

function negocioIdDesdeToken(request: FastifyRequest) {
  const user = request.user as { negocioId?: string };
  return user.negocioId as string;
}

export async function fichaPropia(request: FastifyRequest, reply: FastifyReply) {
  const negocio = await buscarFichaPropia(negocioIdDesdeToken(request));
  if (!negocio) return reply.code(404).send({ error: "Negocio no encontrado" });
  const { password_hash: _password_hash, ...resto } = negocio;
  return reply.send(resto);
}

export async function actualizarFichaPropia(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as {
    nombre?: string;
    descripcion?: string;
    direccion?: string;
    telefono?: string;
    categoria_id?: string;
  };
  let negocio = await actualizarFicha(negocioIdDesdeToken(request), body);

  if (body.direccion) {
    const coordenadas = await geocodificarDireccion(body.direccion, negocio.ciudad.nombre, negocio.ciudad.region);
    await actualizarCoordenadas(negocio.id, coordenadas);
    negocio = { ...negocio, latitud: coordenadas?.latitud ?? null, longitud: coordenadas?.longitud ?? null };
  }

  const { password_hash: _password_hash, ...resto } = negocio;
  return reply.send(resto);
}

export async function actualizarHorariosPropios(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as {
    horarios?: { dia_semana: number; hora_apertura: string; hora_cierre: string }[];
  };

  if (!Array.isArray(body.horarios)) {
    return reply.code(400).send({ error: "horarios debe ser un arreglo" });
  }

  for (const h of body.horarios) {
    if (!esDiaSemanaValido(h.dia_semana) || !esHoraValida(h.hora_apertura) || !esHoraValida(h.hora_cierre)) {
      return reply.code(400).send({ error: "Cada horario requiere dia_semana (0-6) y horas en formato HH:MM" });
    }
  }

  const horarios = await reemplazarHorarios(negocioIdDesdeToken(request), body.horarios);
  return reply.send(horarios);
}

export async function actualizarEnlacesPropios(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as { enlaces?: { plataforma: string; url: string }[] };

  if (!Array.isArray(body.enlaces)) {
    return reply.code(400).send({ error: "enlaces debe ser un arreglo" });
  }

  for (const e of body.enlaces) {
    if (!esPlataformaValida(e.plataforma) || !e.url) {
      return reply.code(400).send({ error: "Cada enlace requiere plataforma válida y url" });
    }
  }

  const enlaces = await reemplazarEnlaces(
    negocioIdDesdeToken(request),
    body.enlaces as { plataforma: Plataforma; url: string }[],
  );
  return reply.send(enlaces);
}

export async function busquedaPublica(request: FastifyRequest, reply: FastifyReply) {
  const query = request.query as { categoria_id?: string; q?: string; abierto_ahora?: string };
  const negocios = await buscarPublico({
    categoriaId: query.categoria_id,
    q: query.q,
    abiertoAhora: query.abierto_ahora === "true",
  });
  return reply.send(negocios);
}

export async function novedadesDeHoy(_request: FastifyRequest, reply: FastifyReply) {
  const negocios = await listarNovedadesHoy();
  return reply.send(negocios);
}

export async function negociosParaMapa(_request: FastifyRequest, reply: FastifyReply) {
  const negocios = await listarNegociosParaMapa();
  return reply.send(negocios);
}

export async function fichaPublica(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const negocio = await buscarFichaPublica(id);
  if (!negocio) return reply.code(404).send({ error: "Negocio no encontrado" });
  await registrarVista(id);
  const { password_hash: _password_hash, ...resto } = negocio;
  return reply.send(resto);
}
