---
title: Admin Service
description: Standalone admin UI.
---

# Admin Service

Standalone Next.js service at `./admin`. 

## Stack

- Next.js 16 (App Router, TypeScript) with `output: "standalone"`.
- zustand for the client-side ping list.
- shadcn/ui `vega` preset (Base UI).
- Buf Connect (`@connectrpc/connect`) with protobuf-es generated code.

## Layout

```text
admin/
  app/page.tsx                              Admin home page
  app/api/admin.v1.PingService/Ping/route.ts  Connect handler
  app/api/pings/stream/route.ts             SSE stream
  components/ping-feed.tsx                  live feed UI
  lib/ping-hub.ts                           in-process publisher
  lib/ping-store.ts                         zustand client store
  server/connect.ts                         PingService implementation
  gen/                                      generated, committed
contracts/proto/admin/v1/admin.proto        contract
contracts/buf.admin.gen.yaml                codegen config
infra/docker/admin.Dockerfile               runtime image
```

## Endpoints

### `POST /api/admin.v1.PingService/Ping`

Connect unary RPC. `Ping(msg)` trims the message, rejects an empty message with `invalid_argument`, and publishes the ping to live subscribers.

```bash
curl -sS -X POST http://localhost:3000/api/admin.v1.PingService/Ping \
  -H 'Content-Type: application/json' \
  -H 'Connect-Protocol-Version: 1' \
  -d '{"msg":"hello"}'
```

Success: `200 {}`. Empty message: `400 {"code":"invalid_argument","message":"msg must not be empty"}`.

### `GET /api/pings/stream`

Server-sent events. Sends `ready` on connect, then one `ping` event per published ping:

```text
event: ping
data: {"id":"...","msg":"hello","at":"2026-12-07T21:39:26.259Z"}
```

A 15 second keepalive comment keeps the connection alive. The stream closes cleanly when the client disconnects.

## Pings

Pings enter only through `PingService.Ping`; the home page is read-only. The server keeps no history: it publishes each ping to currently connected SSE clients, and zustand prepends it to the client list, newest first. A freshly loaded page is empty until new pings arrive.

The publisher is a single in-process `globalThis` singleton. This is intentional for one standalone process. Multiple replicas would need an external pub/sub.

## Logging

The server uses pino with JSON lines on stdout. Levels are `DEBUG`, `INFO`, `WARNING`, and `ERROR`; set the threshold with `ADMIN_LOG_LEVEL` (default `info`). Events:

- `INFO` ping published, including `pingId`, `msg`, and subscriber count.
- `WARNING` rejected ping (empty message) or SSE keepalive failure.
- `ERROR` unexpected RPC failure.
- `DEBUG` SSE keepalive ticks.
- `INFO` SSE client connected and disconnected.

Dev logs land in `./logs/admin.jsonl` through the Taskfile `tee`. Compose uses the container stdout.

## Running

```bash
task proto:admin  # regenerate admin/gen after changing the proto
task dev:admin    # host dev mode, logs to ./logs/admin.jsonl
task test:admin   # ping hub tests
```

`ADMIN_HOST` and `ADMIN_PORT` set host and port (see [configs.md](./configs.md)). In Docker, compose sets `ADMIN_HOST=0.0.0.0` and maps `ADMIN_PORT` on both sides.

## Docker and compose

Compose runs the same standalone image in prod and dev:

```bash
docker compose --env-file .env -f ./infra/compose.yaml up --build admin
```

The service joins the `monitor`, `bench`, and `generator` networks. Compose provides `INFRA_VICTORIA_LOGS_HOST` / `INFRA_VICTORIA_LOGS_PORT` and `INFRA_NATS_HOST` / `INFRA_NATS_PORT` as connection settings only; admin does not yet publish or consume NATS messages. Host-run dev apps should use `localhost` for these service hosts. See [configs.md](./configs.md) and [compose.md](./compose.md).
