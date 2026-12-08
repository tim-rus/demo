---
title: Docker Compose Layout and Rules
description: File layout, project names, network topology, and naming rules for compose files.
---

# Docker Compose Layout and Rules

## Files

| File | Mode | Env file | Purpose |
| --- | --- | --- | --- |
| `infra/compose.yaml` | prod | `.env` | Whole system in Docker. Driven by `up` / `down`. |
| `infra/compose.dev.yaml` | dev | `.env.dev` | Dev infrastructure and dev-mode system. Driven by `infra:up` / `infra:down` / `dev`. |

Both files currently live directly in `./infra/`, next to `./infra/docker` (service images) and `./infra/configs` (reserved).

Both files contain `hello`, VictoriaLogs, Vector, NATS, and SurrealDB services. Prod also contains `admin`; dev runs admin on the host through `task dev:admin`.

## Project names

Compose project name is set explicitly, so Docker does not invent one:

```yaml
# infra/compose.yaml
name: demo
```

```yaml
# infra/compose.dev.yaml
name: demo-dev
```

## Networks

Six networks, one per boundary. Keys are short; `name:` is the full Docker name.

Prod (`infra/compose.yaml`):

```yaml
networks:
  monitor:
    name: demo-net-monitor
    driver: bridge

  bench:
    name: demo-net-bench
    driver: bridge

  mb:
    name: demo-net-mb
    driver: bridge

  mg:
    name: demo-net-mg
    driver: bridge

  gb:
    name: demo-net-gb
    driver: bridge

  generator:
    name: demo-net-generator
    driver: bridge
```

Dev (`infra/compose.dev.yaml`) repeats the same keys with `-dev` inserted after `demo-net`:

```yaml
networks:
  monitor:
    name: demo-net-dev-monitor
    driver: bridge

  bench:
    name: demo-net-dev-bench
    driver: bridge

  # same for mb, mg, gb, generator
```

| Network | Connects |
| --- | --- |
| `monitor` | monitor services |
| `bench` | testbench services |
| `mb` | monitor <-> testbench |
| `mg` | monitor <-> generator |
| `gb` | generator <-> testbench |
| `generator` | generator services and the admin console |

Services join only the networks they need:

```yaml
services:
  monitor-dev-api:
    networks:
      - monitor
      - mb
      - mg
```

```yaml
services:
  bench-dev-api:
    networks:
      - bench
      - mb
      - gb
```

```yaml
services:
  generator-dev-runner:
    networks:
      - mg
      - gb
```

```yaml
services:
  admin:
    networks:
      - monitor
      - bench
      - generator
```

## Naming rules

### Networks

- Prod: `demo-net-{monitor|bench|mb|mg|gb}`
- Dev: `demo-net-dev-{monitor|bench|mb|mg|gb}`

### Services

Template: `{monitor|bench|generator}[-dev]-{service_name}`

Examples:

```text
monitor-api         # prod
monitor-dev-api     # dev
bench-queue         # prod
bench-dev-queue     # dev
generator-runner    # prod
generator-dev-runner # dev
```

The standalone admin service keeps the plain name `admin` in both files. Prod container - `demo-admin`. The `hello` placeholder follows the same scheme (`demo-hello` / `demo-dev-hello`).

## Mounts

External folders are **bind-mounted**, never declared as named volumes. Persistent data goes under `./data`.

```yaml
services:
  bench-dev-db:
    volumes:
      - ./data/bench-db:/var/lib/postgresql/data
```

Infrastructure bind mounts resolve from `infra/` to the repository root: VictoriaLogs uses `../data/logs`, Vector checkpoints use `../data/vector`, NATS JetStream uses `../data/nats`, and SurrealDB uses `../data/surrealdb`.

SurrealDB listens on port `INFRA_SURREALDB_PORT`, publishes that port to the host, and joins `monitor`. It uses SurrealKV storage. Its root credentials come from `INFRA_SURREALDB_USER` and `INFRA_SURREALDB_PASSWORD`; its data persists under `./data/surrealdb`. The container runs as UID `65532`; on Linux, make the bind-mounted directory writable by that UID before first start, for example with `sudo chown 65532 ./data/surrealdb`.

Vector reads Docker logs from the current Compose project through `/var/run/docker.sock`. Dev also reads `../logs/*`; prod does not mount the logs directory. Its API listens privately at `vector:8686` and has no published host port. Docker socket access grants broad control over the daemon, so treat Vector as highly privileged.

## Ports

Host and container ports come from the same env var, so compose and app config stay in sync.
Published ports bind to host loopback (`127.0.0.1`) so Docker does not expose them directly on public interfaces and bypass the host firewall.

```yaml
services:
  monitor-dev-api:
    ports:
      - "${MONITOR_API_PORT}:${MONITOR_API_PORT}"
```

Services that do not run in dev mode (infrastructure mainly) may hardcode the container port:

```yaml
services:
  bench-db:
    ports:
      - "${BENCH_DB_PORT}:5432"
```

Services running locally in dev mode (`dev:*` tasks) are excluded from `compose.dev.yaml`.  

Variable definitions: see [configs.md](./configs.md).

## Rules summary

1. Set `name:` explicitly in every compose file.
2. Declare all six networks with explicit `name:` and `driver: bridge`.
3. Name services by the `{system}[-dev]-{service}` template.
4. Bind-mount external folders; do not use named volumes.
5. Read host ports from env vars; use the same var for the container port when the service runs in dev mode.
6. Keep prod and dev files in sync: same structure, `-dev` only in dev names and env file.
