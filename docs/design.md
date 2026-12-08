---
title: System Design and Structure
description: Overview of the observability demo, its three subsystems, and repository layout.
---

# System Design and Structure

## Goal

The project demonstrates engineering skills: system design, distributed systems, AI-based systems (RAG, tooling, rank/rerank), observability (logs, metrics), multiple languages and frameworks, use of AI agents in development, third-party integrations, and basic product thinking.

## Product in one paragraph

A real-time observability and distributed tracing platform. It visualizes request paths on a live map, node load, and statistics. An AI assistant answers questions about any request and explains its path and events. A separate test bench emulates a real product, and a load generator feeds it traffic.

## Subsystems

### monitor — the platform

- Real-time tracing visualization: request path on a map.
- Node load and system statistics.
- AI assistant over requests: explain path, events, failure causes.
- Uses streaming to the UI (see [Transport](#transport)).

### testbench — the monitoring target

Distributed request processing system that simulates a real product:

- services
- databases
- load balancers
- queues
- API
- external integrations

### generator — traffic generation

Parametrized load generator that reproduces user scenarios and load profiles.

### admin — standalone operator console

Next.js service with its own Connect `PingService` and a live ping feed. It is independent of the three main subsystems and is used as a small, self-contained UI target. See [admin.md](./admin.md).

## Transport

Communication uses several transports:

- **connectrpc** for service-to-service calls, including `admin.v1.PingService`.
- **REST** for regular request/response traffic.
- **SSE** for browser-side event streams, such as the admin ping feed.

Raw WebSockets are avoided: connectrpc covers streaming without custom WebSocket plumbing.

Contracts live in `./contracts`:

```text
/contracts
  /proto
  buf.*.yaml
```

Protobuf code is generated via the `proto` task group (see [taskfile.md](./taskfile.md)).

## Repository layout

Monorepo with three systems, infrastructure, contracts, and dev artifacts:

```text
./
  /admin        # admin's ui
  /monitor      # platform
  /testbench    # monitoring target
  /generator    # traffic generation
  /admin        # standalone admin UI + PingService

  /infra
    /docker
    /configs
    compose.yaml       # prod
    compose.dev.yaml   # dev

  /contracts
    /proto
    buf.*.yaml

  /data   # persistent data docker bindings
  /logs   # dev mode logs

  /docs

  README.md
  taskfile.yaml
  .env
  .env.dev
  .env.example
  ...
```

Notes:

- Compose files currently sit directly in `./infra/` (`compose.yaml`, `compose.dev.yaml`). `./infra/docker` holds images such as `admin.Dockerfile`; `./infra/configs` is reserved for supporting files.
- Both compose files contain the `hello` placeholder and the `admin` service; real services are added per system.
- Root `.env` and `.env.dev` are local runtime files; `.env.example` lists the required keys.

## Data flow

- `generator` sends traffic to `testbench`.
- `testbench` serves as the monitored system.
- `monitor` collects telemetry and traces, visualizes them, and feeds the AI assistant.
- `admin` accepts pings through its Connect API and streams them to its own UI over SSE.

Exact protocols and component split inside each system: tbd.

## Next steps

- Fill in services per system.
- Define protobuf contracts.
- Define environment variables.
- Choose test stack.
