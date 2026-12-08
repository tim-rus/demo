Type: grilling
Status: resolved

## Question

Choose default values for `INFRA_VICTORIA_LOGS_PORT` and `INFRA_NATS_PORT`. Each value will set both the container listener and published host port. Recommended defaults: VictoriaLogs `9428` and NATS client `4222`.

## Answer

Use VictoriaLogs `9428` and NATS client `4222`. Each value sets both the container listener and host-published port.
