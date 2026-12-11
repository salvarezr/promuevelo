import type { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../services/prisma.js";
import { compararPassword } from "../services/authService.js";
import { listarTodasLasCompras } from "../services/compraService.js";

export async function loginAdmin(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as { email?: string; password?: string };

  if (!body.email || !body.password) {
    return reply.code(400).send({ error: "email y password son obligatorios" });
  }

  const emailValido = body.email === process.env.ADMIN_EMAIL;
  const passwordValida =
    emailValido && (await compararPassword(body.password, process.env.ADMIN_PASSWORD_HASH as string));

  if (!emailValido || !passwordValida) {
    return reply.code(401).send({ error: "Credenciales inválidas" });
  }

  const token = await reply.jwtSign({ role: "admin" }, { expiresIn: "1d" });
  return reply.send({ token });
}

export async function negociosPendientes(_request: FastifyRequest, reply: FastifyReply) {
  const negocios = await prisma.negocio.findMany({
    where: { verificado: false },
    include: { ciudad: true, categoria: true },
    orderBy: { creado_en: "asc" },
  });
  return reply.send(negocios);
}

export async function aprobarNegocio(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const negocio = await prisma.negocio.update({ where: { id }, data: { verificado: true } });
  return reply.send({ id: negocio.id, verificado: negocio.verificado });
}

export async function todasLasCompras(_request: FastifyRequest, reply: FastifyReply) {
  const compras = await listarTodasLasCompras();
  return reply.send(compras);
}
