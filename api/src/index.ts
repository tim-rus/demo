import { createServer } from "node:http";
import type { ConnectRouter } from "@connectrpc/connect";
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { GreetService } from "./gen/api/v1/greet_pb.js";

const routes = (router: ConnectRouter) =>
  router.service(GreetService, {
    greet: ({ name }) => ({ greeting: `Hello, ${name || "world"}` }),
  });

const host = process.env.API_HOST ?? "localhost";
const port = Number(process.env.API_PORT ?? 8082);

createServer(connectNodeAdapter({ routes })).listen(port, host, () => {
  console.log(`api listening on http://${host}:${port}`);
});
