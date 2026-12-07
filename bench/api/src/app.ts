import Fastify from "fastify";
import { randomUUID } from "node:crypto";
import { logger } from "./logger.js";

export function buildApp() {
  const app = Fastify({
    loggerInstance: logger,
    genReqId: () => randomUUID(),
  });

  app.get("/", async (request) => {
    request.log.info({ requestId: request.id }, "request handled");
    return { requestId: request.id };
  });

  return app;
}
