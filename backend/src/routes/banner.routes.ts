import type { FastifyInstance } from "fastify";
import {
  actualizarBannerAdmin,
  bannersAdmin,
  bannersPublicos,
  crearBannerAdmin,
  eliminarBannerAdmin,
  moverBannerAdmin,
  subirImagenBannerAdmin,
} from "../controllers/bannerController.js";

export async function bannerRoutes(app: FastifyInstance) {
  app.get("/banners", bannersPublicos);

  app.get("/admin/banners", { preHandler: app.verificarAdmin }, bannersAdmin);
  app.post("/admin/banners", { preHandler: app.verificarAdmin }, crearBannerAdmin);
  app.put("/admin/banners/:id", { preHandler: app.verificarAdmin }, actualizarBannerAdmin);
  app.put("/admin/banners/:id/imagen", { preHandler: app.verificarAdmin }, subirImagenBannerAdmin);
  app.delete("/admin/banners/:id", { preHandler: app.verificarAdmin }, eliminarBannerAdmin);
  app.post("/admin/banners/:id/mover", { preHandler: app.verificarAdmin }, moverBannerAdmin);
}
