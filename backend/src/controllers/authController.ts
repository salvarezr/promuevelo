import type { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../services/prisma.js";
import { hashPassword, compararPassword } from "../services/authService.js";
import { actualizarCoordenadas, crearNegocio, buscarPorEmail } from "../services/negocioService.js";
import { crearPruebaGratuitaDeRegistro } from "../services/compraService.js";
import { geocodificarDireccion } from "../services/geocodingService.js";

function sinPassword<T extends { password_hash: string }>(negocio: T) {
  const { password_hash: _password_hash, ...resto } = negocio;
  return resto;
}

export async function registro(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as {
    nombre?: string;
    email?: string;
    password?: string;
    ciudad_id?: string;
    categoria_id?: string;
    telefono?: string;
    direccion?: string;
  };

  if (!body.nombre || !body.email || !body.password || !body.ciudad_id || !body.categoria_id) {
    return reply
      .code(400)
      .send({ error: "nombre, email, password, ciudad_id y categoria_id son obligatorios" });
  }

  const [ciudad, categoria, negocioExistente] = await Promise.all([
    prisma.ciudad.findUnique({ where: { id: body.ciudad_id } }),
    prisma.categoria.findUnique({ where: { id: body.categoria_id } }),
    buscarPorEmail(body.email),
  ]);

  if (!ciudad) return reply.code(400).send({ error: "ciudad_id no existe" });
  if (!categoria) return reply.code(400).send({ error: "categoria_id no existe" });
  if (negocioExistente) return reply.code(409).send({ error: "Ya existe un negocio con ese email" });

  const password_hash = await hashPassword(body.password);
  const negocio = await crearNegocio({
    nombre: body.nombre,
    email: body.email,
    password_hash,
    ciudad_id: body.ciudad_id,
    categoria_id: body.categoria_id,
    telefono: body.telefono,
    direccion: body.direccion,
  });

  await crearPruebaGratuitaDeRegistro(negocio.id);
  negocio.plan_actual = "mensual";

  if (negocio.direccion) {
    const coordenadas = await geocodificarDireccion(negocio.direccion, ciudad.nombre, ciudad.region);
    if (coordenadas) {
      await actualizarCoordenadas(negocio.id, coordenadas);
      negocio.latitud = coordenadas.latitud;
      negocio.longitud = coordenadas.longitud;
    }
  }

  const token = await reply.jwtSign({ negocioId: negocio.id }, { expiresIn: "7d" });
  return reply.code(201).send({ token, negocio: sinPassword(negocio) });
}

export async function login(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as { email?: string; password?: string };

  if (!body.email || !body.password) {
    return reply.code(400).send({ error: "email y password son obligatorios" });
  }

  const negocio = await buscarPorEmail(body.email);
  if (!negocio) return reply.code(401).send({ error: "Credenciales inválidas" });

  const passwordValida = await compararPassword(body.password, negocio.password_hash);
  if (!passwordValida) return reply.code(401).send({ error: "Credenciales inválidas" });

  const token = await reply.jwtSign({ negocioId: negocio.id }, { expiresIn: "7d" });
  return reply.send({ token, negocio: sinPassword(negocio) });
}
