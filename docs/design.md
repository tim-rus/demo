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

## Transport

Communication uses several transports:

- **connectrpc** for service-to-service calls and UI streaming.
- **REST** for regular request/response traffic.
- **SSE** probably for browser-side event streams.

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
  /monitor      # platform
  /testbench    # monitoring target
  /generator    # traffic generation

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

- Compose files currently sit directly in `./infra/` (`compose.yaml`, `compose.dev.yaml`). `./infra/docker` and `./infra/configs` are reserved for supporting files.
- Both compose files are skeletons with a single `hello` service; real services are added per system.
- Root `.env`, `.env.dev`, and `.env.example` exist but are empty.

## Data flow

- `generator` sends traffic to `testbench`.
- `testbench` serves as the monitored system.
- `monitor` collects telemetry and traces, visualizes them, and feeds the AI assistant.

Exact protocols and component split inside each system: tbd.

## Next steps

- Fill in services per system.
- Define protobuf contracts.
- Define environment variables.
- Choose test stack.
