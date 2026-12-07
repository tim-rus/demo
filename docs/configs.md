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

All three are currently empty at the repo root.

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

## Config folders

```text
./infra/configs   # service configs (reserved)
./contracts       # proto + buf.*.yaml
./data            # persistent data bind mounts
./logs            # dev mode logs ({service}.jsonl)
```

- `./data` is bind-mounted into containers; it holds persistent state.
- `./logs` receives dev log streams from Taskfile tasks via `tee`.
- `./infra/configs` is reserved for config files mounted into services.
- `./infra/docker` is reserved for Docker-related supporting files.

## Variables

tbd — no variables defined yet. Add rows as services land:

| Variable | Mode | Default | Used by | Purpose |
| --- | --- | --- | --- | --- |
| tbd | tbd | tbd | tbd | tbd |

## Rules summary

1. All ports from env vars.
2. `.env` for prod, `.env.dev` for dev, `.env.example` as key reference.
3. Bind mounts for `./data`; no named volumes.
4. Config values that are not secrets may live in `./infra/configs`.
