import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { prisma } from "./services/prisma.js";
import { iniciarCronVencimientoDiario } from "./services/vencimientoDiasPublicados.js";
import { UPLOADS_DIR } from "./services/uploadService.js";
import { authRoutes } from "./routes/auth.routes.js";
import { catalogoRoutes } from "./routes/catalogo.routes.js";
import { negocioRoutes } from "./routes/negocio.routes.js";
import { compraRoutes } from "./routes/compra.routes.js";
import { adminRoutes } from "./routes/admin.routes.js";
import { bannerRoutes } from "./routes/banner.routes.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true, methods: ["GET", "POST", "PUT", "PATCH", "DELETE"] });
await app.register(jwt, { secret: process.env.JWT_SECRET as string });
await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024 } });
await app.register(fastifyStatic, { root: UPLOADS_DIR, prefix: "/uploads/" });

app.decorate("verificarNegocio", async (request, reply) => {
  try {
    await request.jwtVerify();
    if (!("negocioId" in request.user)) throw new Error("Token no corresponde a un negocio");
  } catch {
    reply.code(401).send({ error: "No autorizado" });
  }
});

app.decorate("verificarAdmin", async (request, reply) => {
  try {
    await request.jwtVerify();
    if (!("role" in request.user) || request.user.role !== "admin") {
      throw new Error("Token no corresponde a un administrador");
    }
  } catch {
    reply.code(401).send({ error: "No autorizado" });
  }
});

app.get("/health", async () => {
  await prisma.$queryRaw`SELECT 1`;
  return { status: "ok", db: "connected" };
});

await app.register(authRoutes);
await app.register(catalogoRoutes);
await app.register(negocioRoutes);
await app.register(compraRoutes);
await app.register(adminRoutes);
await app.register(bannerRoutes);

const port = Number(process.env.PORT) || 3001;

app.listen({ port, host: "0.0.0.0" }).then(() => {
  iniciarCronVencimientoDiario();
});

async function apagar() {
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", apagar);
process.on("SIGTERM", apagar);
