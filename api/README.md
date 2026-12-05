# api

Node + TypeScript API using ConnectRPC over `node:http`.

## Setup

```sh
npm install
npm run gen    # regenerate src/gen from proto/ (buf CLI required)
```

## Run

```sh
npm run dev    # watch mode
npm run build && npm start
```

Server listens on `PORT` (default `8080`).

## Layout

- `proto/` — protobuf sources
- `src/gen/` — generated protobuf-es code (committed)
- `src/index.ts` — ConnectRPC routes and HTTP server
