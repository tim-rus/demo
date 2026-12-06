import { createClient } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import { GreetService } from "../gen/api/v1/greet_pb";
import { RagService } from "../gen/api/v1/rag_pb";
import { HelpdeskService } from "../gen/api/v1/helpdesk_pb";
import { Dispatcher } from "../gen/orchestrator/v1/dispatcher_pb";
import { QueueService } from "../gen/api/v1/queue_pb";

const transport = createConnectTransport({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8082",
});

export const greetClient = createClient(GreetService, transport);
export const pingClient = createClient(RagService, transport);
export const helpdeskClient = createClient(HelpdeskService, transport);
export const dispatcherClient = createClient(Dispatcher, transport);
export const queueClient = createClient(QueueService, transport);
