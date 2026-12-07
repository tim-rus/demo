import Fastify from "fastify";
import { randomUUID } from "node:crypto";

export function buildApp() {
  const app = Fastify({
    logger: true,
    genReqId: () => randomUUID(),
  });

  app.get("/", async (request) => {
    request.log.info({ requestId: request.id }, "request handled");
    return { requestId: request.id };
  });

  return app;
}
