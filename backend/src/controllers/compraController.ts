import type { FastifyReply, FastifyRequest } from "fastify";
import {
  cancelarSuscripcion,
  crearCompra,
  diasRestantes,
  listarComprasDeNegocio,
  type Modalidad,
} from "../services/compraService.js";
import { buscarPlanYArchivos } from "../services/negocioService.js";
import { inicioDeHoyUTC } from "../services/fecha.js";

const MODALIDADES_VALIDAS: Modalidad[] = ["mensual", "anual", "bajo_demanda"];

function negocioIdDesdeToken(request: FastifyRequest) {
  const user = request.user as { negocioId?: string };
  return user.negocioId as string;
}

export async function crearCompraPropia(request: FastifyRequest, reply: FastifyReply) {
  const body = request.body as { modalidad?: string; fechas?: string[] };

  if (!body.modalidad || !MODALIDADES_VALIDAS.includes(body.modalidad as Modalidad)) {
    return reply.code(400).send({ error: "modalidad debe ser mensual, anual o bajo_demanda" });
  }

  const modalidad = body.modalidad as Modalidad;
  let fechas: Date[] = [];

  if (modalidad === "bajo_demanda") {
    if (!Array.isArray(body.fechas) || body.fechas.length === 0) {
      return reply.code(400).send({ error: "bajo_demanda requiere un arreglo de fechas no vacío" });
    }

    const hoy = inicioDeHoyUTC();

    // Fechas tipo "YYYY-MM-DD" ya se parsean como medianoche UTC (spec ISO 8601).
    fechas = body.fechas.map((f) => new Date(f));

    const hayFechaInvalida = fechas.some((f) => Number.isNaN(f.getTime()) || f < hoy);
    if (hayFechaInvalida) {
      return reply.code(400).send({ error: "Las fechas deben ser válidas y no pueden estar en el pasado" });
    }
  }

  const compra = await crearCompra(negocioIdDesdeToken(request), modalidad, fechas);
  return reply.code(201).send(compra);
}

export async function misCompras(request: FastifyRequest, reply: FastifyReply) {
  const compras = await listarComprasDeNegocio(negocioIdDesdeToken(request));
  return reply.send(compras);
}

export async function miFacturacion(request: FastifyRequest, reply: FastifyReply) {
  const negocioId = negocioIdDesdeToken(request);
  const [negocio, dias] = await Promise.all([buscarPlanYArchivos(negocioId), diasRestantes(negocioId)]);
  if (!negocio) return reply.code(404).send({ error: "Negocio no encontrado" });
  return reply.send({ plan_actual: negocio.plan_actual, dias_restantes: dias });
}

export async function cancelarSuscripcionPropia(request: FastifyRequest, reply: FastifyReply) {
  await cancelarSuscripcion(negocioIdDesdeToken(request));
  return reply.send({ plan_actual: "free", dias_restantes: 0 });
}
