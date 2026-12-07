# Map: Admin service

## Destination

A working standalone `admin` service at `./admin`: a Next.js (TypeScript) app using zustand and shadcn's `vega` preset, serving an `Admin` home page with a live, newest-first ping feed over SSE, plus a Buf Connect `admin.v1.PingService` defined in `./contracts/proto/admin/v1`. Dockerised via `./infra/docker/admin.Dockerfile`, wired into both compose files, runnable with `task dev:admin`, and documented in `./docs`.

## Notes

- Execution-carrying effort, confirmed by the user: tickets are build tasks, not only decisions.
- Tracker: local markdown under `.scratch/add-admin/`. Ticket types follow the wayfinder vocabulary.
- Skills for every session: `grilling`, `domain-modeling`, `shadcn`, `ponytail`, `caveman`.
- Stack fixed by prompt: Next.js TS, zustand, shadcn `vega`, `output: "standalone"`.
- Pings enter only through `PingService.Ping(msg)`. The home page is read-only; visual checks use curl.
- No server-side ping store: the Connect handler publishes each ping to live SSE subscribers, and zustand holds the list client-side. A freshly loaded page is empty until new pings arrive.
- Networks: do not add an `admin` network. Add a `generator` network (`demo-net-generator` / `demo-net-dev-generator`). Admin joins `monitor`, `bench`, and `generator`.
- Admin service is in both `compose.yaml` and `compose.dev.yaml`, built from `admin.Dockerfile`.
- `ADMIN_HOST` / `ADMIN_PORT` drive host and port. `.env.example` documents them; never read or write `.env` / `.env.dev`.
- Generated proto TypeScript is committed, so Docker builds do not need buf. `task proto` runs `buf generate`.
- Commit per ticket with `[ai] ...` messages.

## Decisions so far

- [Research ConnectRPC in Next.js](./issues/01-research-connect-next.md): use `createConnectRouter` + the universal fetch bridge in an App Router route; connect-es v2 codegen needs only `protoc-gen-es`; SSE is a `ReadableStream` with a `globalThis` publisher.
- [Scaffold the admin Next.js app](./issues/02-scaffold-admin.md): Next.js 16.4.6 + shadcn `vega` (Base UI) at `./admin`, zustand installed, `output: "standalone"`, `dev:admin` task.
- [Ping contract, service, and live feed](./issues/03-ping-contract-and-feed.md): `admin.v1.PingService/Ping` over Connect, empty msg rejected, SSE stream with no history, zustand feed verified live and newest-first in the browser.
- [Docker, compose, and environment wiring](./issues/04-docker-compose-env.md): multi-stage standalone image, `admin` service in prod and dev compose, new `generator` network, `ADMIN_HOST` / `ADMIN_PORT` in `.env.example`; image built and container ping verified.
- [Docs and visual check](./issues/05-docs-and-visual-check.md): new `docs/admin.md`, updates across design/compose/configs/taskfile/tests; `task dev:admin`, `task proto`, `task test:admin`, and the live browser feed all verified.

## Not yet specified

- None. The route to the destination is clear; the live tickets cover it.

## Out of scope

- UI form for creating pings (pings come from external clients only).
- Persisting pings (DB or disk) or replaying history to newly connected clients.
- Auth, multi-page admin navigation, themes beyond the `vega` preset.
- Changes to generator, bench, or monitor services beyond adding the `generator` network.
