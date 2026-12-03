import test from "node:test";
import assert from "node:assert/strict";
import {
  createPaymentValidationMiddleware,
  paymentIdSchemaValidationMiddleware,
  paymentFilterSchemaValidationMiddleware,
} from "../src/middlewares/paymentValidation.middleware.js";

function responseDouble() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("create-payment middleware normalizes valid input and calls next", () => {
  const req = { body: { amount: "1500", currency: "BRL", description: "Pedido", method: "pix" } };
  const res = responseDouble();
  let called = false;

  createPaymentValidationMiddleware(req, res, () => { called = true; });

  assert.equal(called, true);
  assert.equal(req.body.amount, 1500);
});

test("create-payment middleware returns field errors for invalid input", () => {
  const req = { body: { amount: -1 } };
  const res = responseDouble();
  let called = false;

  createPaymentValidationMiddleware(req, res, () => { called = true; });

  assert.equal(called, false);
  assert.equal(res.statusCode, 400);
  assert.ok(Array.isArray(res.body.errors));
  assert.ok(res.body.errors.some((error) => error.field === "amount"));
});

test("ID middleware places the validated path ID into the request body", () => {
  const req = { params: { id: "42" } };
  const res = responseDouble();
  let called = false;

  paymentIdSchemaValidationMiddleware(req, res, () => { called = true; });

  assert.equal(called, true);
  assert.equal(req.body.id, "42");
});

test("ID middleware returns 400 for an empty ID", () => {
  const req = { params: { id: "" } };
  const res = responseDouble();
  let called = false;

  paymentIdSchemaValidationMiddleware(req, res, () => { called = true; });

  assert.equal(called, false);
  assert.equal(res.statusCode, 400);
});

test("filter middleware coerces query pagination values", () => {
  const req = { query: { page: "3", limit: "5" } };
  const res = responseDouble();
  let called = false;

  paymentFilterSchemaValidationMiddleware(req, res, () => { called = true; });

  assert.equal(called, true);
  assert.deepEqual(req.body, { page: 3, limit: 5 });
});
