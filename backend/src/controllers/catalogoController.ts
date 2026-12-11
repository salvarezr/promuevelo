import { prisma } from "../services/prisma.js";

export async function listarCategorias() {
  return prisma.categoria.findMany({ orderBy: { nombre: "asc" } });
}

export async function listarCiudades() {
  return prisma.ciudad.findMany({ orderBy: { nombre: "asc" } });
}
