# Docker, compose, and environment wiring

Type: task
Status: resolved
Blocked by: 02

## Question

Add `./infra/docker/admin.Dockerfile` (multi-stage; Next standalone runtime) and wire the `admin` service into both `infra/compose.yaml` and `infra/compose.dev.yaml`. Add the `generator` network (`demo-net-generator`, `demo-net-dev-generator`); attach admin to `monitor`, `bench`, and `generator`. Map `ADMIN_HOST` / `ADMIN_PORT`, document both in `.env.example`, and keep `.env` / `.env.dev` untouched.

## Answer

- `infra/docker/admin.Dockerfile`: multi-stage `node:24-alpine`, `npm ci`, `next build`, standalone runner as `node` user. `CMD` maps `ADMIN_HOST` / `ADMIN_PORT` to the standalone `HOSTNAME` / `PORT`.
- Both compose files: added `generator` network (`demo-net-generator`, `demo-net-dev-generator`) and the `admin` service (`demo-admin` / `demo-dev-admin`). Admin joins `monitor`, `bench`, `generator`. Ports use `${ADMIN_PORT:-3000}` on both sides; container host is `0.0.0.0`.
- `.env.example` now documents `ADMIN_HOST=localhost` and `ADMIN_PORT=3000`. `.env` / `.env.dev` untouched.
- Added root `.dockerignore` so the repo-root build context excludes `node_modules`, `.next`, logs, data, prompts, and scratch.
- Verified: `docker compose config` passes for both files; `docker build` succeeds; the container answers `Ping` with `200 {}`.
