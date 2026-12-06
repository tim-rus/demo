import type { Client, ConnectRouter } from "@connectrpc/connect";
import { GreetService } from "./gen/api/v1/greet_pb.js";
import { RagService } from "./gen/api/v1/rag_pb.js";
import { HelpdeskService } from "./gen/api/v1/helpdesk_pb.js";
import { Dispatcher } from "./gen/orchestrator/v1/dispatcher_pb.js";
import { QueueService } from "./gen/api/v1/queue_pb.js";
import { queueServiceImpl } from "./queue.js";
import { errAsync } from "./lib/errors.js";

export type RoutesDeps = {
  ragUrl: string;
  helpdeskUrl: string;
  dispatcherClient: Client<typeof Dispatcher>;
};

export function routes(router: ConnectRouter, deps: RoutesDeps) {
  const { ragUrl, helpdeskUrl, dispatcherClient } = deps;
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
}
