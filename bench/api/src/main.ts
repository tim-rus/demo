import { buildApp } from "./app.js";
import { logger } from "./logger.js";

const host = process.env.BENCH_API_HOST;
const port = Number(process.env.BENCH_API_PORT);

if (!host || !Number.isInteger(port) || port <= 0) {
  throw new Error("BENCH_API_HOST and BENCH_API_PORT must be set");
}

const app = buildApp();

try {
  await app.listen({ host, port });
  logger.info({ host, port }, "bench api listening");
} catch (error) {
  logger.error(error);
  process.exit(1);
}
