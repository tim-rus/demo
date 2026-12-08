## Destination

Complete the observability and messaging infrastructure change: add VictoriaLogs, Vector, and NATS/JetStream to both Compose modes, configure admin’s NATS and VictoriaLogs endpoints, and update docs.

## Notes

- Domain: local Compose infrastructure, log collection, and messaging.
- Execution is explicitly in scope; this map carries the change through implementation and validation.
- Continue to consult `caveman` and `ponytail` for code work.
- Add bind mounts under repository-root `./data`: VictoriaLogs `./data/logs`, Vector `./data/vector`, NATS `./data/nats`. Compose files live in `infra/`, so mounts resolve with `../data/...`.
- Add services to both `infra/compose.yaml` and `infra/compose.dev.yaml`.
- Use the repo’s existing image-tag convention (`latest`).
- Vector uses the Elasticsearch sink against VictoriaLogs’ Elasticsearch-compatible API. Parse JSON logs, normalize `timestamp`, `service`, `level`, and `message`, preserve other fields, and drop malformed lines.
- Production Vector collects Docker logs from this Compose project. Dev also collects `../logs/*`.
- Vector reads Docker logs through `/var/run/docker.sock`; document that socket access grants broad Docker daemon control.
- Keep Vector API private at `vector:8686`; no host port mapping.
- Enable file-backed NATS JetStream without auth. Publish only its client port.
- Admin receives NATS and VictoriaLogs host/port settings, but no Vector endpoint and no message publish/consume behavior.
- VictoriaLogs uses its default unauthenticated HTTP listener.

## Decisions so far

<!-- Closed decision tickets are indexed here; details live in their tickets. -->

- [Choose published service port defaults](issues/01-published-ports.md): VictoriaLogs uses port `9428`; NATS client uses port `4222`.

## Not yet specified

- None beyond the open port decision and execution tickets.

## Out of scope

- NATS authentication/TLS and VictoriaLogs authentication.
- Admin stream, producer, or consumer behavior.
- Collecting Docker logs from containers outside these Compose projects.
