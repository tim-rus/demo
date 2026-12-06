import { createServer } from "node:http";
import { createClient } from "@connectrpc/connect";
import { createConnectTransport, connectNodeAdapter } from "@connectrpc/connect-node";
import { Dispatcher } from "./gen/orchestrator/v1/dispatcher_pb.js";
import { connectNats } from "./nats.js";
import { routes } from "./routes.js";
import { errAsync } from "./lib/errors.js";
import { createLogger } from "./lib/logger.js";

const logger = createLogger("api");

const ragHost = process.env.RAG_HOST ?? "localhost";
const ragPort = process.env.RAG_PORT ?? 8083;
const ragUrl = `http://${ragHost}:${ragPort}`;
const helpdeskHost = process.env.HELPDESK_HOST ?? "localhost";
const helpdeskPort = process.env.HELPDESK_PORT ?? 8085;
const helpdeskUrl = `http://${helpdeskHost}:${helpdeskPort}`;

const [, natsErr] = await errAsync(connectNats());
if (natsErr) {
  logger.error({ err: natsErr }, "nats connect failed at startup");
  process.exit(1);
}

const orchestratorHost = process.env.ORCHESTRATOR_HOST ?? "localhost";
const orchestratorPort = process.env.ORCHESTRATOR_PORT ?? 8084;
const orchestratorTransport = createConnectTransport({
  baseUrl: `http://${orchestratorHost}:${orchestratorPort}`,
  httpVersion: "2",
});
export const dispatcherClient = createClient(Dispatcher, orchestratorTransport);

const host = process.env.API_HOST ?? "localhost";
const port = Number(process.env.API_PORT ?? 8082);

const handler = connectNodeAdapter({
  routes: (router) => routes(router, { ragUrl, helpdeskUrl, dispatcherClient }),
});

createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    req.headers["access-control-request-headers"] ?? "Content-Type, Connect-Protocol-Version",
  );

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  handler(req, res);
}).listen(port, host, () => {
  logger.info({ host, port }, "api listening");
});
