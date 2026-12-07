import { Code, ConnectError, type ConnectRouter } from "@connectrpc/connect"
import { randomUUID } from "node:crypto"

import { PingService } from "@/gen/admin/v1/admin_pb"
import { pingHub } from "@/lib/ping-hub"

export default function registerPingService(router: ConnectRouter) {
  router.service(PingService, {
    ping(request) {
      const msg = request.msg.trim()

      if (!msg) {
        throw new ConnectError("msg must not be empty", Code.InvalidArgument)
      }

      pingHub.publish({
        id: randomUUID(),
        msg,
        at: new Date().toISOString(),
      })

      return {}
    },
  })
}
