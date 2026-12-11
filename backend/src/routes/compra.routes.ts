import type { FastifyInstance } from "fastify";
import {
  cancelarSuscripcionPropia,
  crearCompraPropia,
  miFacturacion,
  misCompras,
} from "../controllers/compraController.js";

export async function compraRoutes(app: FastifyInstance) {
  app.post("/negocios/me/compras", { preHandler: app.verificarNegocio }, crearCompraPropia);
  app.get("/negocios/me/compras", { preHandler: app.verificarNegocio }, misCompras);
  app.get("/negocios/me/facturacion", { preHandler: app.verificarNegocio }, miFacturacion);
  app.post(
    "/negocios/me/cancelar-suscripcion",
    { preHandler: app.verificarNegocio },
    cancelarSuscripcionPropia,
  );
}
