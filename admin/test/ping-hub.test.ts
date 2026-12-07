import assert from "node:assert/strict"
import test from "node:test"

import { PingHub } from "../lib/ping-hub"

const ping = (msg: string) => ({
  id: msg,
  msg,
  at: "2026-01-01T00:00:00.000Z",
})

test("PingHub delivers pings to every active subscriber", () => {
  const hub = new PingHub()
  const first: string[] = []
  const second: string[] = []

  hub.subscribe((event) => first.push(event.msg))
  const unsubscribe = hub.subscribe((event) => second.push(event.msg))

  hub.publish(ping("one"))
  unsubscribe()
  hub.publish(ping("two"))

  assert.deepEqual(first, ["one", "two"])
  assert.deepEqual(second, ["one"])
})
