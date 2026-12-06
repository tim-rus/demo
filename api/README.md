# api

Node + TypeScript API using ConnectRPC over `node:http`.

## Setup

```sh
npm install
```

Proto codegen runs from the repo root with `buf generate` (buf CLI required).
Generated code lives in `src/gen/` and is committed.

## Run

```sh
npm run dev    # watch mode
npm run build && npm start
```

Server listens on `API_HOST` (default `localhost`) and `API_PORT` (default `8082`).
Connects to NATS on `NATS_HOST`/`NATS_PORT` (default `localhost`/`4222`); JetStream service in `compose.yaml`.

## Layout

- `../proto/` — protobuf sources
- `src/gen/` — generated protobuf-es code (committed)
- `src/routes.ts` — ConnectRPC routes
- `src/index.ts` — HTTP server
