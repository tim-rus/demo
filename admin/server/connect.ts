import { Code, ConnectError, type ConnectRouter } from "@connectrpc/connect"
import { randomUUID } from "node:crypto"

import { PingService } from "@/gen/admin/v1/admin_pb"
import { logger } from "@/lib/logger"
import { pingHub } from "@/lib/ping-hub"

export default function registerPingService(router: ConnectRouter) {
  router.service(PingService, {
    ping(request) {
      const msg = request.msg.trim()

      if (!msg) {
        logger.warn({ reason: "empty-msg" }, "ping rejected")
        throw new ConnectError("msg must not be empty", Code.InvalidArgument)
      }

      const ping = {
        id: randomUUID(),
        msg,
        at: new Date().toISOString(),
      }

      pingHub.publish(ping)

      logger.info(
        {
          pingId: ping.id,
          pingMsg: ping.msg,
          subscribers: pingHub.subscriberCount,
        },
        "ping published",
      )

      return {}
    },
  })
}
