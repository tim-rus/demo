import { createServer } from "node:http";
import type { ConnectRouter } from "@connectrpc/connect";
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { GreetService } from "./gen/api/v1/greet_pb.js";
import { PingService } from "./gen/api/v1/ping_pb.js";

const ragUrl = process.env.RAG_URL ?? "http://localhost:8083";

const routes = (router: ConnectRouter) => {
  router.service(GreetService, {
    greet: ({ name }) => ({ greeting: `Hello, ${name || "world"}` }),
  });
  router.service(PingService, {
    ping: async () => {
      const res = await fetch(`${ragUrl}/api/ping`);
      if (!res.ok) throw new Error(`rag ping failed: ${res.status}`);
      const { timestamp } = (await res.json()) as { timestamp: string };
      return { timestamp };
    },
  });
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
  console.log(`api listening on http://${host}:${port}`);
});
