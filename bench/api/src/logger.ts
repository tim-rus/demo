import pino from "pino";

const level = process.env.BENCH_API_LOG_LEVEL ?? "info";

if (!["debug", "info", "warn", "error"].includes(level)) {
  throw new Error("BENCH_API_LOG_LEVEL must be one of: debug, info, warn, error");
}

export const logger = pino({
  level,
  base: { service: "bench-api" },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label.toUpperCase() }),
  },
});
