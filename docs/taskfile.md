---
title: Taskfile Rules and Tasks
description: Taskfile conventions, task groups, and the current task list.
---

# Taskfile Rules and Tasks

Root `taskfile.yaml` uses Taskfile v3 with `set: [pipefail]` enabled.

## Task groups

Group tasks with comment headers (`# DEV MODE`, `# TESTS`, `# PROD`, `# CONTRACTS`). Use `desc:` with an imperative phrase.

| Group | Tasks | Purpose |
| --- | --- | --- |
| dev infra | `infra:up`, `infra:down` | Run/stop dev infrastructure (DB, message broker, etc.) in Docker. |
| dev | `dev`, `dev:*` | Run the system in dev mode, including `dev:admin`, `dev:monitor:ui`, `dev:generator`, `dev:bench:api`. |
| prod | `up`, `down` | Run/stop the whole system in Docker. |
| contracts | `proto`, `proto:*` | Generate protobuf code (`proto` runs `buf generate`). |
| tests | `test`, `test:*` | Run tests, including `test:admin` and `test:bench:api`. |

`setup` may be added later; not part of the current scheme.

## Current tasks

### `infra:up`

Ups dev infrastructure, waits for health, then follows logs.

```bash
docker compose --env-file .env.dev -f ./infra/compose.dev.yaml up --build --wait
docker compose --env-file .env.dev -f ./infra/compose.dev.yaml logs -f
```

### `infra:down`

```bash
docker compose --env-file .env -f ./infra/compose.dev.yaml down --remove-orphans
```

Note: current skeleton passes `.env` here while `infra:up` passes `.env.dev`. Dev mode uses `.env.dev`; keep them consistent.

### `dev`

Runs the system in dev mode. Currently a stub writing `./logs/dummy.log`.

### `dev:admin`

Runs the admin service from `./admin` on the host, logging to `./logs/admin.jsonl`:

```bash
cd ./admin && npm run dev
```

Environment comes from `.env.dev` (`ADMIN_HOST`, `ADMIN_PORT`), with defaults `0.0.0.0` and `3000`.

### `up` / `down`

Prod lifecycle. `up` adds `-d --build --wait`.

```bash
docker compose --env-file .env -f ./infra/compose.yaml up -d --build --wait
docker compose --env-file .env -f ./infra/compose.yaml down --remove-orphans
```

### `test` / `test:admin`

`test` is still a stub writing `./logs/dummy.log`. `test:admin` runs the admin ping hub tests and logs to `./logs/admin-test.jsonl`.

### `proto`

Generates all proto-code.  

Run it after any proto change; commit the generated files.

### `proto:admin`

Generates TypeScript from `contracts/proto` into `admin/gen` using `contracts/buf.admin.gen.yaml`:

```bash
cd ./contracts && buf generate --template buf.admin.gen.yaml
```

## Env files

- Dev tasks: `--env-file .env.dev`
- Prod tasks: `--env-file .env`
- Compose files: `./infra/compose.dev.yaml` (dev), `./infra/compose.yaml` (prod)

## Log streaming

Dev commands (`dev`, `dev:*`, `test`, `proto`) stream logs to `./logs/{service}.jsonl` with `tee`:

```bash
task dev 2>&1 | tee ./logs/{service}.jsonl
```

Current stubs create `./logs` and tee into `./logs/dummy.log`:

```bash
mkdir -p ./logs && echo "not implemented" 2>&1 | tee ./logs/dummy.log
```

When implementing a task, keep the `mkdir -p ./logs` + `tee` pattern and replace `dummy` with the service name. Current service logs: `admin.jsonl`, `generator.jsonl`, `bench-api.jsonl`, `admin-test.jsonl`, `bench-api-test.jsonl`, `proto.jsonl`.

## Planned expansions

- `dev:*` — one task per service or per system.
- `proto:*` — per-contract or per-language generation.
- `test:*` — unit, integration, and per-system test targets.
- `setup` — optional bootstrap.
