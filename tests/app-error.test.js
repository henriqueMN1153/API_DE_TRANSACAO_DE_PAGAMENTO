import test from "node:test";
import assert from "node:assert/strict";
import AppError from "../src/utils/AppError.js";

test("AppError preserves message and HTTP status", () => {
  const error = new AppError("Not found", 404);
  assert.equal(error.message, "Not found");
  assert.equal(error.statusCode, 404);
  assert.ok(error instanceof Error);
});
