import { createClient } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import { GreetService } from "../gen/api/v1/greet_pb";
import { PingService } from "../gen/api/v1/ping_pb";
import { Dispatcher } from "../gen/orchestrator/v1/dispatcher_pb";

const transport = createConnectTransport({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8082",
});

export const greetClient = createClient(GreetService, transport);
export const pingClient = createClient(PingService, transport);
export const dispatcherClient = createClient(Dispatcher, transport);
