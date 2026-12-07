# Ping contract, service, and live feed

Type: task
Status: open
Blocked by: 01, 02

## Question

Define `admin.v1.PingService` in `./contracts/proto/admin/v1` with `Ping(msg: string)` returning an empty response and an error for an empty message, plus buf config. Generate and commit TypeScript bindings into `./admin`.

Implement the Connect route handler that publishes each ping to in-process subscribers, and the SSE route that streams those pings to browsers without storing history. Build the `Admin` home page: shadcn layout, `Admin` header, zustand store, and a newest-first live ping list that updates through `EventSource`.

## Answer

Pending.
