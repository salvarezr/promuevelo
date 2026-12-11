import { prisma } from "../src/services/prisma.js";

const CIUDADES = [{ nombre: "Constitución", region: "Región del Maule" }];

const CATEGORIAS = [
  { nombre: "Gastronomía", icono: "utensils" },
  { nombre: "Alojamiento", icono: "bed-double" },
  { nombre: "Belleza y estética", icono: "scissors" },
  { nombre: "Salud", icono: "heart-pulse" },
  { nombre: "Servicios para el hogar", icono: "wrench" },
  { nombre: "Comercio y tiendas", icono: "shopping-bag" },
  { nombre: "Deporte y bienestar", icono: "dumbbell" },
  { nombre: "Automotriz", icono: "car" },
  { nombre: "Turismo y arriendos", icono: "tent" },
  { nombre: "Otros servicios", icono: "sparkles" },
];

async function main() {
  for (const ciudad of CIUDADES) {
    const existente = await prisma.ciudad.findFirst({ where: { nombre: ciudad.nombre } });
    if (!existente) {
      await prisma.ciudad.create({ data: ciudad });
      console.log(`Ciudad creada: ${ciudad.nombre}`);
    }
  }

  for (const categoria of CATEGORIAS) {
    const existente = await prisma.categoria.findFirst({ where: { nombre: categoria.nombre } });
    if (!existente) {
      await prisma.categoria.create({ data: categoria });
      console.log(`Categoría creada: ${categoria.nombre}`);
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
