import assert from "node:assert/strict"
import test from "node:test"

import { logger } from "../lib/logger"

test("logger exports a pino instance", () => {
  assert.ok(logger)
  assert.equal(typeof logger.info, "function")
  assert.equal(typeof logger.warn, "function")
  assert.equal(typeof logger.error, "function")
  assert.equal(typeof logger.debug, "function")
})
