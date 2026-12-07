# Scaffold the admin Next.js app

Type: task
Status: resolved
Blocked by:

## Question

Create `./admin` as a Next.js TypeScript app with the shadcn `vega` preset, zustand installed, and `output: "standalone"` in `next.config.ts`. Add the `dev:admin` Taskfile task so the app runs from the repo root in dev mode with `ADMIN_HOST` / `ADMIN_PORT`, logging to `./logs/admin.jsonl`.

## Answer

Scaffolded `./admin` with shadcn 4.23.0, Next.js 16.4.6, `vega` preset (Base UI), TypeScript. Installed `zustand`, `@connectrpc/connect`, `@bufbuild/protobuf`, `@bufbuild/protoc-gen-es`, `tsx`. Set `output: "standalone"` in `next.config.ts`. Added `dev:admin` to `taskfile.yaml` (dotenv `../.env.dev`, logs to `../logs/admin.jsonl`). `npm run typecheck` and `npm run build` pass.
