import pino from "pino"

const LOG_LEVELS = ["debug", "info", "warn", "error"] as const

export type LogLevel = (typeof LOG_LEVELS)[number]

export function parseLogLevel(value: string | undefined): LogLevel {
  const level = value ?? "info"

  if (!LOG_LEVELS.includes(level as LogLevel)) {
    throw new Error(`ADMIN_LOG_LEVEL must be one of: ${LOG_LEVELS.join(", ")}`)
  }

  return level as LogLevel
}

const levelLabels: Record<string, string> = {
  warn: "WARNING",
}

export const logger = pino({
  level: parseLogLevel(process.env.ADMIN_LOG_LEVEL),
  base: { service: "admin" },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: (levelLabels[label] ?? label).toUpperCase() }),
  },
})
