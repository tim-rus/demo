import { createConnectRouter } from "@connectrpc/connect"
import { ConnectError } from "@connectrpc/connect"
import {
  universalServerRequestFromFetch,
  universalServerResponseToFetch,
} from "@connectrpc/connect/protocol"

import { logger } from "@/lib/logger"
import registerPingService from "@/server/connect"

const router = createConnectRouter()
registerPingService(router)

const handler = router.handlers.find(
  (candidate) => candidate.requestPath === "/admin.v1.PingService/Ping",
)

if (!handler) {
  throw new Error("PingService handler not registered")
}

const pingHandler = handler

async function route(request: Request) {
  try {
    return universalServerResponseToFetch(
      await pingHandler(universalServerRequestFromFetch(request, {})),
    )
  } catch (error) {
    if (!(error instanceof ConnectError)) {
      logger.error({ err: error }, "ping rpc failed")
    }

    throw error
  }
}

export const POST = route
export const dynamic = "force-dynamic"
