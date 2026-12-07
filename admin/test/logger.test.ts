import assert from "node:assert/strict"
import test from "node:test"

import { parseLogLevel } from "../lib/logger"

test("parseLogLevel accepts supported levels and defaults to info", () => {
  assert.equal(parseLogLevel(undefined), "info")

  for (const level of ["debug", "info", "warn", "error"] as const) {
    assert.equal(parseLogLevel(level), level)
  }

  assert.throws(() => parseLogLevel("verbose"), /ADMIN_LOG_LEVEL/)
})
