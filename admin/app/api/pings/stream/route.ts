import { randomUUID } from "node:crypto"

import { logger } from "@/lib/logger"
import { pingHub } from "@/lib/ping-hub"

export const dynamic = "force-dynamic"

const HEARTBEAT_MS = 15_000

export function GET(request: Request) {
  const encoder = new TextEncoder()
  const clientId = randomUUID()
  let closed = false
  let unsubscribe: (() => void) | undefined
  let heartbeat: ReturnType<typeof setInterval> | undefined

  const cleanup = () => {
    if (closed) {
      return
    }

    closed = true

    if (heartbeat) {
      clearInterval(heartbeat)
    }

    unsubscribe?.()
    heartbeat = undefined
    unsubscribe = undefined

    logger.info({ clientId }, "sse client disconnected")
  }

  logger.info({ clientId }, "sse client connected")

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        )
      }

      send("ready", { ok: true })

      unsubscribe = pingHub.subscribe((ping) => {
        try {
          send("ping", ping)
        } catch {
          cleanup()
        }
      })

      heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": keepalive\n\n"))
          logger.debug({ clientId }, "sse keepalive")
        } catch {
          logger.warn({ clientId }, "sse keepalive failed")
          cleanup()
        }
      }, HEARTBEAT_MS)

      request.signal.addEventListener(
        "abort",
        () => {
          cleanup()

          try {
            controller.close()
          } catch {
            // stream already closed
          }
        },
        { once: true },
      )
    },
    cancel() {
      cleanup()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}
