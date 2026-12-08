**goals**:
1. add VictoriaLogs service
2. add Datadog Vector service
3. add NATS/JetStream service
4. connect `admin` to nats/jetstream
5. update compose files
6. update docs

**data**:
- victoria logs: ./data/logs
- vector: ./data/vector
- nats/jetstream: ./data/nats

services go to both `compose.yaml` and `compose.dev.yaml`.  

**vector**:
- in prod collects logs only from docker
- collects logs from docker (infra services) and ./logs/*
- extract fields: timestamp, service, level, message, *.

**env vars**:
- INFRA_VICTORIA_LOGS_HOST / INFRA_VICTORIA_LOGS_PORT
- INFRA_VECTOR_HOST / INFRA_VECTOR_PORT
- INFRA_NATS_HOST / INFRA_NATS_PORT
