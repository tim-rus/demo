---
title: Test Rules
description: How tests are run and named in this repository.
---

# Test Rules

## Tasks

Tests run through the Taskfile, never by calling test binaries directly.

| Task | Purpose |
| --- | --- |
| `test` | Run all tests. |
| `test:admin` | Admin ping hub tests (`node:test` via `tsx`). |
| `test:bench:api` | Bench API tests (`node:test` via `tsx`). |

```bash
task test
```

`test` is currently a stub writing `./logs/dummy.log`:

```bash
mkdir -p ./logs && echo "not implemented" 2>&1 | tee ./logs/dummy.log
```

`test:admin` runs the ping hub test from `./admin` and logs to `./logs/admin-test.jsonl`:

```bash
cd ./admin && npm test
```

## Rules

1. Add a `test:*` task for each system or test layer instead of growing `test` inline.
2. Keep the `mkdir -p ./logs` + `tee ./logs/{service}.jsonl` pattern for log-producing runs.
3. Tests must pass under `pipefail`; a failing pipe fails the task.

## tbd

- Test frameworks and languages per remaining system.
- Unit vs integration split.
- Coverage requirements.
- Test data and fixtures.
- Running tests in Docker vs on host.
