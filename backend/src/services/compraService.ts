import { prisma } from "./prisma.js";
import { diaUTC, inicioDeHoyUTC } from "./fecha.js";

export type Modalidad = "mensual" | "anual" | "bajo_demanda";

const PRECIO_MENSUAL_CLP = 13_000;
const PRECIO_ANUAL_CLP = 130_000;
const PRECIO_POR_DIA_CLP = 1_000;
const DIAS_MENSUAL = 30;
const DIAS_ANUAL = 365;
const DIAS_PRUEBA_GRATUITA = 30;

export function calcularPrecio(modalidad: Modalidad, cantidadDias: number) {
  if (modalidad === "mensual") return PRECIO_MENSUAL_CLP;
  if (modalidad === "anual") return PRECIO_ANUAL_CLP;
  return PRECIO_POR_DIA_CLP * cantidadDias;
}

function fechasConsecutivasDesdeHoy(cantidad: number) {
  const hoy = inicioDeHoyUTC();
  return Array.from({ length: cantidad }, (_, i) => diaUTC(hoy, i));
}

export async function crearCompra(
  negocioId: string,
  modalidad: Modalidad,
  fechasSeleccionadas: Date[],
) {
  const fechas =
    modalidad === "mensual"
      ? fechasConsecutivasDesdeHoy(DIAS_MENSUAL)
      : modalidad === "anual"
        ? fechasConsecutivasDesdeHoy(DIAS_ANUAL)
        : fechasSeleccionadas;

  const montoTotal = calcularPrecio(modalidad, fechas.length);

  return prisma.$transaction(async (tx) => {
    const compra = await tx.compra.create({
      data: {
        negocio_id: negocioId,
        monto_total_clp: montoTotal,
        estado: "pagada",
      },
    });

    await tx.diaPublicado.createMany({
      data: fechas.map((fecha) => ({
        negocio_id: negocioId,
        compra_id: compra.id,
        fecha,
        estado: "activo",
      })),
    });

    await tx.negocio.update({
      where: { id: negocioId },
      data: { plan_actual: modalidad },
    });

    return tx.compra.findUniqueOrThrow({
      where: { id: compra.id },
      include: { diasPublicados: { orderBy: { fecha: "asc" } } },
    });
  });
}

// Fase 4: todo negocio nuevo recibe 30 días de prueba gratuita del plan
// destacado al registrarse, vía una Compra de cortesía (monto 0).
export async function crearPruebaGratuitaDeRegistro(negocioId: string) {
  const fechas = fechasConsecutivasDesdeHoy(DIAS_PRUEBA_GRATUITA);

  await prisma.$transaction(async (tx) => {
    const compra = await tx.compra.create({
      data: { negocio_id: negocioId, monto_total_clp: 0, estado: "cortesia" },
    });

    await tx.diaPublicado.createMany({
      data: fechas.map((fecha) => ({
        negocio_id: negocioId,
        compra_id: compra.id,
        fecha,
        estado: "activo",
      })),
    });

    await tx.negocio.update({ where: { id: negocioId }, data: { plan_actual: "mensual" } });
  });
}

export async function diasRestantes(negocioId: string) {
  const hoy = inicioDeHoyUTC();
  return prisma.diaPublicado.count({
    where: { negocio_id: negocioId, estado: "activo", fecha: { gte: hoy } },
  });
}

// El negocio decide dejar de estar destacado antes de que se acaben sus días
// pagados — no hay reembolso (no hay pasarela de pago real todavía), solo
// vence los días activos restantes y vuelve a plan free de inmediato.
export async function cancelarSuscripcion(negocioId: string) {
  await prisma.$transaction([
    prisma.diaPublicado.updateMany({
      where: { negocio_id: negocioId, estado: "activo" },
      data: { estado: "vencido" },
    }),
    prisma.negocio.update({ where: { id: negocioId }, data: { plan_actual: "free" } }),
  ]);
}

export function listarComprasDeNegocio(negocioId: string) {
  return prisma.compra.findMany({
    where: { negocio_id: negocioId },
    include: { diasPublicados: { orderBy: { fecha: "asc" } } },
    orderBy: { fecha_compra: "desc" },
  });
}

export function listarTodasLasCompras() {
  return prisma.compra.findMany({
    include: { negocio: { select: { id: true, nombre: true, email: true } } },
    orderBy: { fecha_compra: "desc" },
  });
}
