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

## Quick map

```text
./monitor      observability platform (UI, tracing, AI assistant)
./testbench    monitoring target (distributed request processing)
./generator    traffic generator
./infra        docker compose files, configs
./contracts    protobuf contracts, buf configs
./data         persistent data bind mounts
./logs         dev mode logs
./docs         this documentation
```

## Conventions used in these docs

- Examples are illustrative, not copied from final code.
- `tbd` marks a decision not yet recorded in `DEVLOG.md`.
- Authoritative rules live in `DEVLOG.md`; if a doc disagrees with it, `DEVLOG.md` wins.
