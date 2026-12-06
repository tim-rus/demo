import { connect, type NatsConnection } from "nats";
import { errAsync } from "./lib/errors.js";
import { createLogger } from "./lib/logger.js";

const logger = createLogger("api:nats");

const natsHost = process.env.NATS_HOST ?? "localhost";
const natsPort = process.env.NATS_PORT ?? 4222;
const servers = `nats://${natsHost}:${natsPort}`;

export let nats: NatsConnection | undefined;

let connecting: Promise<NatsConnection> | undefined;

export async function connectNats(): Promise<NatsConnection> {
  if (nats) return nats;
  if (connecting) return connecting;
  connecting = (async () => {
    logger.info({ servers }, "connecting to nats");
    const [conn, err] = await errAsync(
      connect({
        servers,
        waitOnFirstConnect: true,
        maxReconnectAttempts: -1,
      })
    );
    if (err) {
      logger.error({ err, servers }, "nats connect failed");
      connecting = undefined;
      throw err;
    }
    nats = conn;
    logger.info({ servers }, "nats connected");
    conn.closed().then(() => logger.info("nats connection closed")).catch(() => {});
    return conn;
  })();
  return connecting;
}

export async function closeNats(): Promise<void> {
  await nats?.close();
}

process.on("SIGTERM", closeNats);
process.on("SIGINT", closeNats);
