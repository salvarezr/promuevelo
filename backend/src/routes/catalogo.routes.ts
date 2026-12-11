import type { FastifyInstance } from "fastify";
import { listarCategorias, listarCiudades } from "../controllers/catalogoController.js";

export async function catalogoRoutes(app: FastifyInstance) {
  app.get("/categorias", async () => listarCategorias());
  app.get("/ciudades", async () => listarCiudades());
}
