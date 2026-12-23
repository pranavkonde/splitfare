import test from "node:test";
import assert from "node:assert/strict";
import { apiClient } from "../lib/api-client.ts";

apiClient.setToken("test");

test("rejects failed HTTP responses even with a success envelope", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ success: true, data: [] }, { status: 503 }));
  await assert.rejects(apiClient.notifications.list(), { status: 503 });
});

test("preserves status on a non-JSON gateway error", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("Unavailable", { status: 502 }));
  await assert.rejects(apiClient.notifications.list(), { status: 502 });
});

test("rejects null payloads without a property access error", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json(null));
  await assert.rejects(apiClient.notifications.list(), { message: "Invalid response from server" });
});

test("preserves structured API errors", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({
    success: false, error: { message: "Try later", code: "LIMIT", details: { seconds: 10 } }
  }, { status: 429 }));
  await assert.rejects(apiClient.notifications.list(), {
    message: "Try later", status: 429, code: "LIMIT", details: { seconds: 10 }
  });
});

test("returns successful response data", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ success: true, data: [1] }));
  assert.deepEqual(await apiClient.notifications.list(), [1]);
});
