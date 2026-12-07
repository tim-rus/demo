# Ping contract, service, and live feed

Type: task
Status: resolved
Blocked by: 01, 02

## Question

Define `admin.v1.PingService` in `./contracts/proto/admin/v1` with `Ping(msg: string)` returning an empty response and an error for an empty message, plus buf config. Generate and commit TypeScript bindings into `./admin`.

Implement the Connect route handler that publishes each ping to in-process subscribers, and the SSE route that streams those pings to browsers without storing history. Build the `Admin` home page: shadcn layout, `Admin` header, zustand store, and a newest-first live ping list that updates through `EventSource`.

## Answer

- Contract: `contracts/proto/admin/v1/admin.proto` defines `admin.v1.PingService/Ping`, empty `PingResponse`. `contracts/proto/buf.yaml` and `contracts/buf.gen.yaml` generate TypeScript into `admin/gen` with `protoc-gen-es`.
- RPC: `admin/app/api/admin.v1.PingService/Ping/route.ts` bridges `createConnectRouter` to the App Router fetch handler. `Ping` trims the message, rejects empty input with `invalid_argument`, and publishes to the in-process hub. Verified with curl: `200 {}`, and empty msg → `400 {"code":"invalid_argument"}`.
- SSE: `admin/app/api/pings/stream/route.ts` streams `ready` then `ping` events with a 15s keepalive and abort cleanup. No history is kept.
- UI: `HomePage` has the `Admin` header and a zustand-backed `PingFeed` that prepends pings from `EventSource`.
- Verified in browser: two pings arrived live, newest first, without reload.
- `task proto` now runs `buf generate`; `test:admin` added. `npm run typecheck`, `npm test`, and `npm run build` pass.
