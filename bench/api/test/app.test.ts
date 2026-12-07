import assert from "node:assert/strict";
import test from "node:test";
import { buildApp } from "../src/app.js";

test("GET / echoes a unique request id", async () => {
  const app = buildApp();

  try {
    const first = await app.inject({ method: "GET", url: "/" });
    const second = await app.inject({ method: "GET", url: "/" });

    assert.equal(first.statusCode, 200);
    assert.equal(second.statusCode, 200);
    assert.notEqual(first.json().requestId, second.json().requestId);
  } finally {
    await app.close();
  }
});
