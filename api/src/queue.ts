import { timestampFromMs, timestampNow } from "@bufbuild/protobuf/wkt";
import type { MessageInitShape } from "@bufbuild/protobuf";
import type { HandlerContext } from "@connectrpc/connect";
import { QueueService, MessageResponseSchema } from "./gen/api/v1/queue_pb.js";
import type { SubRequest } from "./gen/api/v1/queue_pb.js";
import { errSync } from "./lib/errors.js";
import { nats } from "./nats.js";

const subject = "queue.message";

interface QueuePayload {
  service_name?: string;
  timestamp_ms?: number;
}

export const queueServiceImpl = {
  sub: async function* (req: SubRequest, ctx: HandlerContext): AsyncIterable<MessageInitShape<typeof MessageResponseSchema>> {
    if (!nats) {
      throw new Error("nats not connected");
    }
    const sub = nats.subscribe(subject);
    try {
      for await (const msg of sub) {
        if (ctx.signal.aborted) break;
        const body = msg.string();
        let serviceName = body;
        let ts = timestampNow();
        const [parsed, parseErr] = errSync<QueuePayload>(() => JSON.parse(body) as QueuePayload);
        if (!parseErr && parsed.service_name) {
          serviceName = parsed.service_name;
          if (parsed.timestamp_ms) {
            ts = timestampFromMs(parsed.timestamp_ms);
          }
        }
        yield {
          timestamp: ts,
          serviceName,
        };
      }
    } finally {
      await sub.unsubscribe();
    }
  },
};
