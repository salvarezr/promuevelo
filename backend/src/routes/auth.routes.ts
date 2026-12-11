import type { FastifyInstance } from "fastify";
import { registro, login } from "../controllers/authController.js";

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/registro", registro);
  app.post("/auth/login", login);
}
