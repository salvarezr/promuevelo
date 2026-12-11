// Script de datos de prueba (NO forma parte del seed oficial de Fase 2.1).
// Genera negocios ficticios para probar la vitrina, el buscador y los planes
// localmente. No usar en producción.
import { prisma } from "../src/services/prisma.js";
import { hashPassword } from "../src/services/authService.js";
import { diaUTC, inicioDeHoyUTC } from "../src/services/fecha.js";

const PASSWORD_DEMO = "demo1234";

type PlanDemo =
  | { tipo: "free" }
  | { tipo: "mensual" }
  | { tipo: "anual" }
  | { tipo: "bajo_demanda"; dias: number }
  | { tipo: "vencido" };

interface NegocioDemo {
  nombre: string;
  categoriaNombre: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  verificado: boolean;
  plan: PlanDemo;
  horarios: { dia_semana: number; hora_apertura: string; hora_cierre: string }[];
  enlaces: { plataforma: "whatsapp" | "instagram" | "facebook" | "sitio_web"; url: string }[];
}

const NEGOCIOS: NegocioDemo[] = [
  {
    nombre: "Restaurant Costa Azul",
    categoriaNombre: "Gastronomía",
    descripcion: "Cocina marina tradicional frente a la costanera de Constitución.",
    direccion: "Costanera 450, Constitución",
    telefono: "+56912340001",
    verificado: true,
    plan: { tipo: "mensual" },
    horarios: [
      { dia_semana: 2, hora_apertura: "12:00", hora_cierre: "22:00" },
      { dia_semana: 3, hora_apertura: "12:00", hora_cierre: "22:00" },
      { dia_semana: 4, hora_apertura: "12:00", hora_cierre: "23:00" },
    ],
    enlaces: [
      { plataforma: "whatsapp", url: "https://wa.me/56912340001" },
      { plataforma: "instagram", url: "https://instagram.com/costaazul.cl" },
    ],
  },
  {
    nombre: "Cabañas Vista al Río",
    categoriaNombre: "Alojamiento",
    descripcion: "Cabañas familiares con vista al río Maule, a 5 minutos del centro.",
    direccion: "Camino a Chanco km 3, Constitución",
    telefono: "+56912340002",
    verificado: true,
    plan: { tipo: "anual" },
    horarios: [],
    enlaces: [
      { plataforma: "whatsapp", url: "https://wa.me/56912340002" },
      { plataforma: "sitio_web", url: "https://cabanasvistaalrio.cl" },
    ],
  },
  {
    nombre: "Salón Bella Constitución",
    categoriaNombre: "Belleza y estética",
    descripcion: "Peluquería y manicure, atención con hora previa.",
    direccion: "O'Higgins 210, Constitución",
    telefono: "+56912340003",
    verificado: true,
    plan: { tipo: "bajo_demanda", dias: 2 },
    horarios: [
      { dia_semana: 1, hora_apertura: "10:00", hora_cierre: "19:00" },
      { dia_semana: 2, hora_apertura: "10:00", hora_cierre: "19:00" },
      { dia_semana: 5, hora_apertura: "10:00", hora_cierre: "20:00" },
    ],
    enlaces: [{ plataforma: "instagram", url: "https://instagram.com/bella.constitucion" }],
  },
  {
    nombre: "Centro Kinesiológico Maule",
    categoriaNombre: "Salud",
    descripcion: "Kinesiología deportiva y rehabilitación traumatológica.",
    direccion: "Freire 88, Constitución",
    telefono: "+56912340004",
    verificado: true,
    plan: { tipo: "free" },
    horarios: [{ dia_semana: 1, hora_apertura: "09:00", hora_cierre: "18:00" }],
    enlaces: [],
  },
  {
    nombre: "Gasfitería Hermanos Soto",
    categoriaNombre: "Servicios para el hogar",
    descripcion: "Instalaciones y reparaciones de gasfitería a domicilio.",
    direccion: "Sin local fijo — atención a domicilio",
    telefono: "+56912340005",
    verificado: false,
    plan: { tipo: "free" },
    horarios: [],
    enlaces: [{ plataforma: "whatsapp", url: "https://wa.me/56912340005" }],
  },
  {
    nombre: "Minimarket Don Pedro",
    categoriaNombre: "Comercio y tiendas",
    descripcion: "Abarrotes, bebidas y artículos de primera necesidad.",
    direccion: "Balmaceda 300, Constitución",
    telefono: "+56912340006",
    verificado: true,
    plan: { tipo: "mensual" },
    horarios: [
      { dia_semana: 0, hora_apertura: "09:00", hora_cierre: "21:00" },
      { dia_semana: 1, hora_apertura: "08:00", hora_cierre: "21:00" },
      { dia_semana: 2, hora_apertura: "08:00", hora_cierre: "21:00" },
      { dia_semana: 3, hora_apertura: "08:00", hora_cierre: "21:00" },
      { dia_semana: 4, hora_apertura: "08:00", hora_cierre: "21:00" },
      { dia_semana: 5, hora_apertura: "08:00", hora_cierre: "22:00" },
      { dia_semana: 6, hora_apertura: "09:00", hora_cierre: "22:00" },
    ],
    enlaces: [{ plataforma: "whatsapp", url: "https://wa.me/56912340006" }],
  },
  {
    nombre: "Gimnasio FuerzaSur",
    categoriaNombre: "Deporte y bienestar",
    descripcion: "Musculación, funcional y clases grupales.",
    direccion: "Membrillar 150, Constitución",
    telefono: "+56912340007",
    verificado: true,
    plan: { tipo: "free" },
    horarios: [{ dia_semana: 1, hora_apertura: "07:00", hora_cierre: "22:00" }],
    enlaces: [{ plataforma: "instagram", url: "https://instagram.com/fuerzasur.gym" }],
  },
  {
    nombre: "Taller Mecánico Constitución",
    categoriaNombre: "Automotriz",
    descripcion: "Mecánica general, frenos y suspensión.",
    direccion: "Ruta 160 km 1, Constitución",
    telefono: "+56912340008",
    verificado: true,
    plan: { tipo: "vencido" },
    horarios: [{ dia_semana: 1, hora_apertura: "09:00", hora_cierre: "18:00" }],
    enlaces: [{ plataforma: "whatsapp", url: "https://wa.me/56912340008" }],
  },
  {
    nombre: "Arriendo Cabaña Playa Larga",
    categoriaNombre: "Turismo y arriendos",
    descripcion: "Arriendo de cabaña para 6 personas a pasos de Playa Larga.",
    direccion: "Playa Larga s/n, Constitución",
    telefono: "+56912340009",
    verificado: false,
    plan: { tipo: "bajo_demanda", dias: 3 },
    horarios: [],
    enlaces: [{ plataforma: "whatsapp", url: "https://wa.me/56912340009" }],
  },
  {
    nombre: "Fotografía Eventos Maule",
    categoriaNombre: "Otros servicios",
    descripcion: "Cobertura fotográfica de matrimonios, cumpleaños y eventos.",
    direccion: "Sin local fijo — atención a domicilio",
    telefono: "+56912340010",
    verificado: true,
    plan: { tipo: "free" },
    horarios: [],
    enlaces: [{ plataforma: "facebook", url: "https://facebook.com/fotoeventosmaule" }],
  },
];

async function main() {
  const ciudad = await prisma.ciudad.findFirst({ where: { nombre: "Constitución" } });
  if (!ciudad) throw new Error("No existe la ciudad Constitución. Corre primero `npm run seed`.");

  const passwordHash = await hashPassword(PASSWORD_DEMO);
  const hoy = inicioDeHoyUTC();

  for (const datos of NEGOCIOS) {
    const categoria = await prisma.categoria.findFirst({ where: { nombre: datos.categoriaNombre } });
    if (!categoria) {
      console.warn(`Categoría no encontrada, se salta: ${datos.categoriaNombre}`);
      continue;
    }

    const email = `demo.${datos.nombre.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@promuevelo.test`;

    const existente = await prisma.negocio.findUnique({ where: { email } });
    if (existente) {
      console.log(`Ya existe, se salta: ${datos.nombre}`);
      continue;
    }

    const negocio = await prisma.negocio.create({
      data: {
        nombre: datos.nombre,
        email,
        password_hash: passwordHash,
        ciudad_id: ciudad.id,
        categoria_id: categoria.id,
        descripcion: datos.descripcion,
        direccion: datos.direccion,
        telefono: datos.telefono,
        verificado: datos.verificado,
        plan_actual: datos.plan.tipo === "vencido" ? "mensual" : datos.plan.tipo === "free" ? "free" : datos.plan.tipo,
      },
    });

    if (datos.horarios.length > 0) {
      await prisma.horario.createMany({
        data: datos.horarios.map((h) => ({ ...h, negocio_id: negocio.id })),
      });
    }

    if (datos.enlaces.length > 0) {
      await prisma.enlaceNegocio.createMany({
        data: datos.enlaces.map((e) => ({ ...e, negocio_id: negocio.id })),
      });
    }

    if (datos.plan.tipo !== "free") {
      const cantidadDias =
        datos.plan.tipo === "mensual" ? 30 : datos.plan.tipo === "anual" ? 365 : datos.plan.tipo === "vencido" ? 5 : datos.plan.dias;

      const montoPorDia = 1_000;
      const monto =
        datos.plan.tipo === "mensual" ? 13_000 : datos.plan.tipo === "anual" ? 130_000 : montoPorDia * cantidadDias;

      const compra = await prisma.compra.create({
        data: { negocio_id: negocio.id, monto_total_clp: monto, estado: "pagada" },
      });

      const fechas =
        datos.plan.tipo === "vencido"
          ? Array.from({ length: cantidadDias }, (_, i) => diaUTC(hoy, -(cantidadDias + 2) + i))
          : Array.from({ length: cantidadDias }, (_, i) => diaUTC(hoy, i));

      await prisma.diaPublicado.createMany({
        data: fechas.map((fecha) => ({
          negocio_id: negocio.id,
          compra_id: compra.id,
          fecha,
          estado: datos.plan.tipo === "vencido" ? "vencido" : "activo",
        })),
      });
    }

    console.log(`Creado: ${datos.nombre} (${datos.plan.tipo}${datos.verificado ? "" : ", pendiente de verificación"})`);
  }

  console.log(`\nListo. Password de todos los negocios demo: "${PASSWORD_DEMO}"`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
