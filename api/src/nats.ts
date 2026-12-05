import { connect, type NatsConnection } from "nats";
import pino from "pino";

const logger = pino({ name: "api:nats", formatters: { level: (label) => ({ level: label }) } });

const servers = process.env.NATS_URL ?? "nats://localhost:4222";

export let nats: NatsConnection | undefined;

let connecting: Promise<NatsConnection> | undefined;

export async function connectNats(): Promise<NatsConnection> {
  if (nats) return nats;
  if (connecting) return connecting;
  connecting = connect({
    servers,
    waitOnFirstConnect: true,
    maxReconnectAttempts: -1,
  })
    .then((conn) => {
      nats = conn;
      logger.info({ servers }, "nats connected");
      conn.closed().then(() => logger.info("nats connection closed")).catch(() => {});
      return conn;
    })
    .catch((err) => {
      logger.error({ err }, "nats connect failed");
      throw err;
    });
  return connecting;
}

export async function closeNats(): Promise<void> {
  await nats?.close();
}

process.on("SIGTERM", closeNats);
process.on("SIGINT", closeNats);
