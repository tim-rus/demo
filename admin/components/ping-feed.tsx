"use client"

import { useEffect } from "react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import type { Ping } from "@/lib/ping-hub"
import { usePingStore } from "@/lib/ping-store"

const badgeVariant = {
  connecting: "secondary",
  live: "default",
  offline: "destructive",
} as const

function formatTime(at: string) {
  return `${at.slice(11, 19)} UTC`
}

export function PingFeed() {
  const pings = usePingStore((state) => state.pings)
  const status = usePingStore((state) => state.status)
  const addPing = usePingStore((state) => state.addPing)
  const setStatus = usePingStore((state) => state.setStatus)

  useEffect(() => {
    const source = new EventSource("/api/pings/stream")

    source.addEventListener("ready", () => setStatus("live"))
    source.addEventListener("ping", (event) => {
      addPing(JSON.parse(event.data) as Ping)
    })
    source.onerror = () => setStatus("offline")

    return () => {
      source.close()
    }
  }, [addPing, setStatus])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pings</CardTitle>
        <CardDescription>
          New pings arrive over SSE, newest first.
        </CardDescription>
        <CardAction>
          <Badge variant={badgeVariant[status]}>{status}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        {pings.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>No pings yet</EmptyTitle>
              <EmptyDescription>
                Call{" "}
                <code className="font-mono text-xs">
                  /api/admin.v1.PingService/Ping
                </code>{" "}
                to start the feed.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col">
            {pings.map((ping, index) => (
              <li key={ping.id}>
                {index > 0 && <Separator />}
                <div className="flex items-baseline justify-between gap-4 py-2">
                  <span className="truncate">{ping.msg}</span>
                  <time
                    className="shrink-0 font-mono text-xs text-muted-foreground"
                    dateTime={ping.at}
                  >
                    {formatTime(ping.at)}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
