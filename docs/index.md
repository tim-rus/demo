---
title: Documentation Index
description: Table of contents for the agent-facing project documentation.
---

# Documentation Index

Docs in this folder are primarily for AI agents. `README.md` in the repo root is for humans.

## Contents

| Document | Purpose |
| --- | --- |
| [design.md](./design.md) | System goals, the three subsystems, and repository structure. |
| [compose.md](./compose.md) | Docker Compose file layout, network and service naming rules. |
| [taskfile.md](./taskfile.md) | Taskfile conventions and the task list. |
| [configs.md](./configs.md) | Environment files, config locations, and variables. |
| [tests.md](./tests.md) | Test task rules. |
| [admin.md](./admin.md) | Standalone admin UI, PingService, and live SSE feed. |
| [monitor-ui.md](./monitor-ui.md) | Monitor React SPA: stack, routes, dev task, lighttpd prod image. |

## Quick map

```text
./admin        admin's ui
./monitor/ui   monitor React SPA (see monitor-ui.md)
./monitor      observability platform (UI, tracing, AI assistant)
./testbench    monitoring target (distributed request processing)
./generator    traffic generator
./admin        standalone admin UI + PingService
./infra        docker compose files, configs
./contracts    protobuf contracts, buf configs
./data         persistent data bind mounts
./logs         dev mode logs
./docs         this documentation
```

## Conventions used in these docs

- Examples are illustrative, not copied from final code.
- `tbd` marks an undecided point.
