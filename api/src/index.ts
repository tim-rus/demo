import { createServer } from "node:http";
import type { ConnectRouter } from "@connectrpc/connect";
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { GreetService } from "./gen/greet/v1/greet_pb.js";

const routes = (router: ConnectRouter) =>
  router.service(GreetService, {
    greet: ({ name }) => ({ greeting: `Hello, ${name || "world"}` }),
  });

const port = Number(process.env.PORT ?? 8080);

createServer(connectNodeAdapter({ routes })).listen(port, () => {
  console.log(`api listening on http://localhost:${port}`);
});
