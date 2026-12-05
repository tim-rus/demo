import { timestampNow } from "@bufbuild/protobuf/wkt";
import type { MessageInitShape } from "@bufbuild/protobuf";
import type { HandlerContext } from "@connectrpc/connect";
import { QueueService, MessageResponseSchema } from "./gen/api/v1/queue_pb.js";
import type { SubRequest } from "./gen/api/v1/queue_pb.js";
import { connectNats } from "./nats.js";

const subject = "queue.message";

export const queueServiceImpl = {
  sub: async function* (req: SubRequest, ctx: HandlerContext): AsyncIterable<MessageInitShape<typeof MessageResponseSchema>> {
    const nc = await connectNats();
    const sub = nc.subscribe(subject);
    try {
      for await (const msg of sub) {
        if (ctx.signal.aborted) break;
        yield {
          timestamp: timestampNow(),
          serviceName: msg.string(),
        };
      }
    } finally {
      await sub.unsubscribe();
    }
  },
};
