# Docker, compose, and environment wiring

Type: task
Status: resolved
Blocked by: 02

## Question

Add `./infra/docker/admin.Dockerfile` (multi-stage; Next standalone runtime) and wire the `admin` service into both `infra/compose.yaml` and `infra/compose.dev.yaml`. Add the `generator` network (`demo-net-generator`, `demo-net-dev-generator`); attach admin to `monitor`, `bench`, and `generator`. Map `ADMIN_HOST` / `ADMIN_PORT`, document both in `.env.example`, and keep `.env` / `.env.dev` untouched.

## Answer

Pending.
