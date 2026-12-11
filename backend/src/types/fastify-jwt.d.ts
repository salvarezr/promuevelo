import "@fastify/jwt";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { negocioId: string } | { role: "admin" };
    user: { negocioId: string } | { role: "admin" };
  }
}
