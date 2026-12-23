import test from "node:test";
import assert from "node:assert/strict";
import { ValidationError, AppError } from "../lib/errors.ts";

test("validation errors work without the V8 stack capture API", () => {
  const original = Error.captureStackTrace;
  let error;
  try {
    Error.captureStackTrace = undefined;
    error = new ValidationError("Invalid amount", { field: "amount" });
  } finally {
    Error.captureStackTrace = original;
  }
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, 400);
  assert.deepEqual(error.toJSON(), {
    success: false,
    error: { message: "Invalid amount", code: "VALIDATION_ERROR", details: { field: "amount" } }
  });
});
