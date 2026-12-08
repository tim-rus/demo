---
title: Configs and Environment Variables
description: Environment file layout, which file each mode uses, and configuration rules.
---

# Configs and Environment Variables

## Env files

| File | Mode | Used by |
| --- | --- | --- |
| `.env` | prod | `up`, `down`, `--env-file .env` |
| `.env.dev` | dev | `infra:up`, `dev`, `--env-file .env.dev` |
| `.env.example` | template | Documentation of required keys |

`.env` and `.env.dev` are local runtime files. `.env.example` is the key reference and is safe to commit.

Rules:

- Every key must exist in `.env.example` with a safe placeholder.
- Never put secrets in `.env.example`.
- Dev and prod use separate files; do not mix values.
- The Taskfile selects the file with `--env-file` (see [taskfile.md](./taskfile.md)).

## Ports

All ports come from environment variables. One var sets both host and container side, so compose and app config agree.

```yaml
services:
  monitor-dev-api:
    ports:
      - "${MONITOR_API_PORT}:${MONITOR_API_PORT}"
```

Naming convention: `{SYSTEM}_{COMPONENT}_PORT`, for example `MONITOR_API_PORT`, `BENCH_API_PORT`.

Services that do not run in dev mode (infrastructure mainly) may hardcode the container port:

```yaml
services:
  bench-db:
    ports:
      - "${BENCH_DB_PORT}:5432"
```

The admin service binds inside the container, so compose sets `ADMIN_HOST=0.0.0.0` and maps `ADMIN_PORT` on both sides.

```yaml
services:
  admin:
    environment:
      ADMIN_HOST: 0.0.0.0
      ADMIN_PORT: ${ADMIN_PORT:-3000}
    ports:
      - "${ADMIN_PORT:-3000}:${ADMIN_PORT:-3000}"
```

## Config folders

```text
./infra/configs   # service configs (reserved)
./contracts       # proto + buf.*.yaml
./data            # persistent data bind mounts
./logs            # dev mode logs ({service}.jsonl)
```

- `./data` is bind-mounted into containers; it holds persistent state.
- `./logs` receives dev log streams from Taskfile tasks via `tee`.
- `./data/logs`, `./data/vector`, and `./data/nats` persist VictoriaLogs, Vector, and NATS data respectively.
- `./data/surrealdb` persists SurrealDB data.
- `./infra/configs` holds config files mounted into services, including Vector's pipeline.
- `./infra/docker` holds service images, such as `admin.Dockerfile`.

Vector parses JSON lines, uses logger `time` and `msg` as `timestamp` and `message`, normalizes `service`, `level`, and `message`, preserves other fields, and drops malformed lines. Vector's own internal logs bypass JSON parsing. Prod collects Docker logs from its Compose project; dev also reads `./logs/*`. Vector needs `/var/run/docker.sock`; socket access grants broad Docker daemon control, so do not expose this collector to untrusted workloads.

## Variables

| Variable | Mode | Default | Used by | Purpose |
| --- | --- | --- | --- | --- |
| `ADMIN_HOST` | dev/prod | `localhost` (dev), `0.0.0.0` (compose) | admin | Host to bind. |
| `ADMIN_PORT` | dev/prod | `3000` | admin | Port to bind and publish. |
| `ADMIN_LOG_LEVEL` | dev/prod | `info` | admin | `debug`, `info`, `warn`, or `error`. |
| `INFRA_VICTORIA_LOGS_HOST` | dev/prod | `victoria-logs` in Compose; `localhost` for host-run dev apps | admin | VictoriaLogs address. |
| `INFRA_VICTORIA_LOGS_PORT` | dev/prod | `9428` | VictoriaLogs, Vector, admin | VictoriaLogs listener and published port. |
| `INFRA_VECTOR_HOST` | dev/prod | `vector` in Compose | callers | Private Vector API address; no host port is published. |
| `INFRA_VECTOR_PORT` | dev/prod | `8686` | callers | Private Vector API port. |
| `INFRA_NATS_HOST` | dev/prod | `nats` in Compose; `localhost` for host-run dev apps | admin | NATS client address. |
| `INFRA_NATS_PORT` | dev/prod | `4222` | NATS, admin | NATS client listener and published port. |
| `INFRA_SURREALDB_URL` | dev/prod | `ws://surrealdb:8000` in `.env.example`; host-run apps use `ws://localhost:8000` | callers | SurrealDB connection URL. Compose apps use service DNS. |
| `INFRA_SURREALDB_NS` | dev/prod | `demo` | callers | SurrealDB namespace. |
| `INFRA_SURREALDB_DB` | dev/prod | `demo` | callers | SurrealDB database. |
| `INFRA_SURREALDB_USER` | dev/prod | `root` | SurrealDB, callers | SurrealDB root username. |
| `INFRA_SURREALDB_PASSWORD` | dev/prod | `change-me` | SurrealDB, callers | SurrealDB root password. Set a private value in local runtime env files. |
| `MONITOR_UI_HOST` | dev/prod | `127.0.0.1` (dev), `0.0.0.0` (compose) | monitor ui | Host to bind. |
| `MONITOR_UI_PORT` | dev/prod | `5173` (dev), `3001` (compose) | monitor ui | Port to bind and publish. |
| `VITE_MONITOR_UI_API_BASE_URL` | dev/prod | `http://localhost:8080` | monitor ui | API base URL, baked in at build time. Imported in `src/config.ts`; not used yet. |
| `BENCH_API_HOST` | dev | `localhost` | generator | Bench API host. |
| `BENCH_API_PORT` | dev | `8080` | generator | Bench API port. |
| `BENCH_API_LOG_LEVEL` | dev | `info` | bench api | Pino log level. |

When running an app directly on the host in dev mode, set `INFRA_VICTORIA_LOGS_HOST=localhost`, `INFRA_NATS_HOST=localhost`, and `INFRA_SURREALDB_URL=ws://localhost:8000`; Compose service DNS names only resolve inside Docker networks.

## Rules summary

1. All ports from env vars.
2. `.env` for prod, `.env.dev` for dev, `.env.example` as key reference.
3. Bind mounts for `./data`; no named volumes.
4. Config values that are not secrets may live in `./infra/configs`.
