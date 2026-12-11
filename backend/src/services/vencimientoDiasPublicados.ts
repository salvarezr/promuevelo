import cron from "node-cron";
import { prisma } from "./prisma.js";
import { inicioDeHoyUTC } from "./fecha.js";

export async function vencerDiasPublicadosPasados() {
  const hoy = inicioDeHoyUTC();

  const resultado = await prisma.diaPublicado.updateMany({
    where: {
      estado: "activo",
      fecha: { lt: hoy },
    },
    data: { estado: "vencido" },
  });

  return resultado.count;
}

// Fase 4: al no quedar ningún DiaPublicado activo (hoy o a futuro), el
// negocio cae automáticamente a plan free.
export async function actualizarPlanesVencidos() {
  const resultado = await prisma.negocio.updateMany({
    where: {
      plan_actual: { not: "free" },
      diasPublicados: { none: { estado: "activo" } },
    },
    data: { plan_actual: "free" },
  });

  return resultado.count;
}

export function iniciarCronVencimientoDiario() {
  // Corre todas las noches a las 02:00 hora local.
  cron.schedule("0 2 * * *", async () => {
    const diasVencidos = await vencerDiasPublicadosPasados();
    const planesVencidos = await actualizarPlanesVencidos();
    console.log(
      `[cron] DiaPublicado vencidos: ${diasVencidos}, negocios que cayeron a plan free: ${planesVencidos}`,
    );
  });
}
