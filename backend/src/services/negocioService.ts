import { Prisma } from "@prisma/client";
import type { Plataforma } from "@prisma/client";
import { prisma } from "./prisma.js";
import { inicioDeHoyUTC } from "./fecha.js";

export function crearNegocio(data: {
  nombre: string;
  email: string;
  password_hash: string;
  ciudad_id: string;
  categoria_id: string;
  telefono?: string;
  direccion?: string;
}) {
  return prisma.negocio.create({ data });
}

export function buscarPorEmail(email: string) {
  return prisma.negocio.findUnique({ where: { email } });
}

export function buscarFichaPropia(negocioId: string) {
  return prisma.negocio.findUnique({
    where: { id: negocioId },
    include: { horarios: true, enlaces: true, ciudad: true, categoria: true, fotos: true },
  });
}

export function actualizarFicha(
  negocioId: string,
  data: {
    nombre?: string;
    descripcion?: string;
    direccion?: string;
    telefono?: string;
    categoria_id?: string;
  },
) {
  return prisma.negocio.update({ where: { id: negocioId }, data, include: { ciudad: true } });
}

export async function reemplazarHorarios(
  negocioId: string,
  horarios: { dia_semana: number; hora_apertura: string; hora_cierre: string }[],
) {
  await prisma.horario.deleteMany({ where: { negocio_id: negocioId } });
  if (horarios.length === 0) return [];
  await prisma.horario.createMany({
    data: horarios.map((h) => ({ ...h, negocio_id: negocioId })),
  });
  return prisma.horario.findMany({ where: { negocio_id: negocioId } });
}

export async function reemplazarEnlaces(
  negocioId: string,
  enlaces: { plataforma: Plataforma; url: string }[],
) {
  await prisma.enlaceNegocio.deleteMany({ where: { negocio_id: negocioId } });
  if (enlaces.length === 0) return [];
  await prisma.enlaceNegocio.createMany({
    data: enlaces.map((e) => ({ ...e, negocio_id: negocioId })),
  });
  return prisma.enlaceNegocio.findMany({ where: { negocio_id: negocioId } });
}

// Fase 4: el plan free solo muestra nombre, categoría, dirección, teléfono
// y un horario — sin descripción, sin enlaces externos, sin fotos y sin
// promociones. El logo, banner y galería de fotos son un beneficio del plan
// pagado (ver services/uploadService.ts para la subida de archivos).
function aplicarRestriccionesPlanFree<
  T extends {
    plan_actual: string;
    descripcion: string | null;
    horarios: unknown[];
    enlaces: unknown[];
    logo_url: string | null;
    banner_url: string | null;
    fotos: unknown[];
  },
>(negocio: T): T {
  if (negocio.plan_actual !== "free") return negocio;
  return {
    ...negocio,
    descripcion: null,
    enlaces: [],
    horarios: negocio.horarios.slice(0, 1),
    logo_url: null,
    banner_url: null,
    fotos: [],
  };
}

function horaActualHHMM() {
  const ahora = new Date();
  return `${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;
}

export async function buscarPublico(filtros: {
  categoriaId?: string;
  q?: string;
  abiertoAhora?: boolean;
}) {
  const hoy = inicioDeHoyUTC();

  const where: Prisma.NegocioWhereInput = {
    OR: [{ plan_actual: "free" }, { diasPublicados: { some: { fecha: hoy, estado: "activo" } } }],
  };

  if (filtros.categoriaId) where.categoria_id = filtros.categoriaId;
  if (filtros.q) where.nombre = { contains: filtros.q };
  if (filtros.abiertoAhora) {
    const diaSemana = new Date().getDay();
    const horaActual = horaActualHHMM();
    where.horarios = {
      some: {
        dia_semana: diaSemana,
        hora_apertura: { lte: horaActual },
        hora_cierre: { gte: horaActual },
      },
    };
  }

  const negocios = await prisma.negocio.findMany({
    where,
    include: {
      categoria: true,
      ciudad: true,
      horarios: true,
      enlaces: true,
      fotos: true,
      diasPublicados: { where: { fecha: hoy, estado: "activo" } },
    },
  });

  const destacados = negocios.filter((n) => n.diasPublicados.length > 0);
  const gratis = negocios.filter((n) => n.diasPublicados.length === 0);

  return [...destacados, ...gratis].map(aplicarRestriccionesPlanFree);
}

export async function listarNovedadesHoy() {
  const hoy = inicioDeHoyUTC();
  return prisma.negocio.findMany({
    where: { diasPublicados: { some: { fecha: hoy, estado: "activo" } } },
    include: {
      categoria: true,
      ciudad: true,
      horarios: true,
      enlaces: true,
      fotos: true,
      diasPublicados: { where: { fecha: hoy, estado: "activo" } },
    },
  });
}

export async function buscarFichaPublica(negocioId: string) {
  const hoy = inicioDeHoyUTC();
  const negocio = await prisma.negocio.findUnique({
    where: { id: negocioId },
    include: {
      categoria: true,
      ciudad: true,
      horarios: true,
      enlaces: true,
      fotos: true,
      diasPublicados: { where: { fecha: hoy, estado: "activo" } },
    },
  });
  return negocio && aplicarRestriccionesPlanFree(negocio);
}

export function registrarVista(negocioId: string) {
  return prisma.negocio.update({
    where: { id: negocioId },
    data: { vistas: { increment: 1 } },
  });
}

export function buscarPlanYArchivos(negocioId: string) {
  return prisma.negocio.findUnique({
    where: { id: negocioId },
    select: { plan_actual: true, logo_url: true, banner_url: true },
  });
}

export function actualizarLogo(negocioId: string, url: string) {
  return prisma.negocio.update({ where: { id: negocioId }, data: { logo_url: url } });
}

export function eliminarLogo(negocioId: string) {
  return prisma.negocio.update({ where: { id: negocioId }, data: { logo_url: null } });
}

export function actualizarBanner(negocioId: string, url: string) {
  return prisma.negocio.update({ where: { id: negocioId }, data: { banner_url: url } });
}

export function eliminarBanner(negocioId: string) {
  return prisma.negocio.update({ where: { id: negocioId }, data: { banner_url: null } });
}

export function agregarFoto(negocioId: string, url: string) {
  return prisma.fotoNegocio.create({ data: { negocio_id: negocioId, url } });
}

export function buscarFoto(fotoId: string, negocioId: string) {
  return prisma.fotoNegocio.findFirst({ where: { id: fotoId, negocio_id: negocioId } });
}

export function eliminarFoto(fotoId: string) {
  return prisma.fotoNegocio.delete({ where: { id: fotoId } });
}

export function actualizarCoordenadas(
  negocioId: string,
  coordenadas: { latitud: number; longitud: number } | null,
) {
  return prisma.negocio.update({
    where: { id: negocioId },
    data: { latitud: coordenadas?.latitud ?? null, longitud: coordenadas?.longitud ?? null },
  });
}

// Para el mapa con pines de todos los negocios publicados (ver ficha pública).
export function listarNegociosParaMapa() {
  return prisma.negocio.findMany({
    where: { verificado: true, latitud: { not: null }, longitud: { not: null } },
    select: {
      id: true,
      nombre: true,
      latitud: true,
      longitud: true,
      categoria: { select: { nombre: true, icono: true } },
    },
  });
}
