import type { FastifyInstance } from "fastify";
import {
  actualizarEnlacesPropios,
  actualizarFichaPropia,
  actualizarHorariosPropios,
  busquedaPublica,
  fichaPropia,
  fichaPublica,
  negociosParaMapa,
  novedadesDeHoy,
} from "../controllers/negocioController.js";
import {
  borrarBanner,
  borrarFoto,
  borrarLogo,
  subirBanner,
  subirFoto,
  subirLogo,
} from "../controllers/fotosController.js";

export async function negocioRoutes(app: FastifyInstance) {
  app.get("/negocios", busquedaPublica);
  app.get("/negocios/novedades", novedadesDeHoy);
  app.get("/negocios/mapa", negociosParaMapa);

  app.get("/negocios/me", { preHandler: app.verificarNegocio }, fichaPropia);
  app.put("/negocios/me", { preHandler: app.verificarNegocio }, actualizarFichaPropia);
  app.put("/negocios/me/horarios", { preHandler: app.verificarNegocio }, actualizarHorariosPropios);
  app.put("/negocios/me/enlaces", { preHandler: app.verificarNegocio }, actualizarEnlacesPropios);

  app.put("/negocios/me/logo", { preHandler: app.verificarNegocio }, subirLogo);
  app.delete("/negocios/me/logo", { preHandler: app.verificarNegocio }, borrarLogo);
  app.put("/negocios/me/banner", { preHandler: app.verificarNegocio }, subirBanner);
  app.delete("/negocios/me/banner", { preHandler: app.verificarNegocio }, borrarBanner);
  app.post("/negocios/me/fotos", { preHandler: app.verificarNegocio }, subirFoto);
  app.delete("/negocios/me/fotos/:id", { preHandler: app.verificarNegocio }, borrarFoto);

  app.get("/negocios/:id", fichaPublica);
}
