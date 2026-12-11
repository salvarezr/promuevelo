import type { FastifyInstance } from "fastify";
import {
  aprobarNegocio,
  loginAdmin,
  negociosPendientes,
  todasLasCompras,
} from "../controllers/adminController.js";

export async function adminRoutes(app: FastifyInstance) {
  app.post("/admin/login", loginAdmin);
  app.get("/admin/negocios-pendientes", { preHandler: app.verificarAdmin }, negociosPendientes);
  app.post("/admin/negocios/:id/aprobar", { preHandler: app.verificarAdmin }, aprobarNegocio);
  app.get("/admin/compras", { preHandler: app.verificarAdmin }, todasLasCompras);
}
