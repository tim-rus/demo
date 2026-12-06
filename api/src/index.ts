import { createServer } from "node:http";
import type { ConnectRouter } from "@connectrpc/connect";
import { createClient } from "@connectrpc/connect";
import { createConnectTransport, connectNodeAdapter } from "@connectrpc/connect-node";
import pino from "pino";
import { GreetService } from "./gen/api/v1/greet_pb.js";
import { RagService } from "./gen/api/v1/rag_pb.js";
import { HelpdeskService } from "./gen/api/v1/helpdesk_pb.js";
import { Dispatcher } from "./gen/orchestrator/v1/dispatcher_pb.js";
import { QueueService } from "./gen/api/v1/queue_pb.js";
import { connectNats } from "./nats.js";
import { queueServiceImpl } from "./queue.js";
import { errAsync } from "./lib/errors.js";

const logger = pino({ name: "api", formatters: { level: (label) => ({ level: label }) } });

const ragUrl = process.env.RAG_URL ?? "http://localhost:8083";
const helpdeskUrl = process.env.HELPDESK_URL ?? "http://localhost:8085";

const [, natsErr] = await errAsync(connectNats());
if (natsErr) {
  logger.error({ err: natsErr }, "nats connect failed at startup");
  process.exit(1);
}

const orchestratorTransport = createConnectTransport({
  baseUrl: process.env.ORCHESTRATOR_URL ?? "http://localhost:8084",
  httpVersion: "2",
});
export const dispatcherClient = createClient(Dispatcher, orchestratorTransport);

const routes = (router: ConnectRouter) => {
  router.service(GreetService, {
    greet: ({ name }) => ({ greeting: `Hello, ${name || "world"}` }),
  });
  router.service(RagService, {
    ping: async () => {
      const [res, fetchErr] = await errAsync(fetch(`${ragUrl}/api/ping`));
      if (fetchErr) throw new Error(`rag ping failed: ${fetchErr.message}`);
      if (!res.ok) throw new Error(`rag ping failed: ${res.status}`);
      const [data, jsonErr] = await errAsync(res.json() as Promise<{ timestamp: string }>);
      if (jsonErr) throw new Error(`rag ping response invalid: ${jsonErr.message}`);
      return { timestamp: data.timestamp };
    },
  });
  router.service(HelpdeskService, {
    ping: async () => {
      const [res, fetchErr] = await errAsync(fetch(`${helpdeskUrl}/api/ping`));
      if (fetchErr) throw new Error(`helpdesk ping failed: ${fetchErr.message}`);
      if (!res.ok) throw new Error(`helpdesk ping failed: ${res.status}`);
      const [data, jsonErr] = await errAsync(res.json() as Promise<{ timestamp: string }>);
      if (jsonErr) throw new Error(`helpdesk ping response invalid: ${jsonErr.message}`);
      return { timestamp: data.timestamp };
    },
  });
  router.service(Dispatcher, {
    spin: (req) => dispatcherClient.spin(req),
    kill: (req) => dispatcherClient.kill(req),
    monitor: (req) => dispatcherClient.monitor(req),
  });
  router.service(QueueService, queueServiceImpl);
};

const host = process.env.API_HOST ?? "localhost";
const port = Number(process.env.API_PORT ?? 8082);

const handler = connectNodeAdapter({ routes });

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
