import { createConnectRouter } from "@connectrpc/connect"
import {
  universalServerRequestFromFetch,
  universalServerResponseToFetch,
} from "@connectrpc/connect/protocol"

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
  return universalServerResponseToFetch(
    await pingHandler(universalServerRequestFromFetch(request, {})),
  )
}

export const POST = route
export const dynamic = "force-dynamic"
