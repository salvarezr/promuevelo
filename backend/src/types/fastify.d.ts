import type { FastifyRequest, FastifyReply } from "fastify";

declare module "fastify" {
  interface FastifyInstance {
    verificarNegocio: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    verificarAdmin: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}
