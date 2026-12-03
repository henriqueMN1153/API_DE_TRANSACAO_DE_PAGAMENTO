import test from "node:test";
import assert from "node:assert/strict";
import { createPaymentSchema, paymentIdSchema, paymentFilterSchema } from "../src/schemas/PaymentSchema.js";

test("schema validates a payment with supported currency, method and amount", () => {
  const result = createPaymentSchema.safeParse({
    amount: "1500", currency: "BRL", description: "Pedido de teste", method: "pix",
  });

  assert.equal(result.success, true);
  assert.equal(result.data.amount, 1500);
});

test("schema rejects unsupported and malformed payment data", () => {
  for (const payment of [
    { amount: 0, currency: "BRL", description: "Pedido", method: "pix" },
    { amount: 10.5, currency: "BRL", description: "Pedido", method: "pix" },
    { amount: 10, currency: "USD", description: "Pedido", method: "pix" },
    { amount: 10, currency: "BRL", description: "oi", method: "pix" },
    { amount: 10, currency: "BRL", description: "Pedido", method: "cartao" },
  ]) assert.equal(createPaymentSchema.safeParse(payment).success, false);
});

test("payment ID requires a non-empty string", () => {
  assert.equal(paymentIdSchema.safeParse({ id: "12" }).success, true);
  assert.equal(paymentIdSchema.safeParse({ id: "" }).success, false);
  assert.equal(paymentIdSchema.safeParse({ id: 12 }).success, false);
});

test("payment filters coerce pagination values and reject limits above 100", () => {
  const parsed = paymentFilterSchema.parse({ page: "2", limit: "25", status: "pending" });
  assert.deepEqual(parsed, { page: 2, limit: 25, status: "pending" });
  assert.equal(paymentFilterSchema.safeParse({ page: "0" }).success, false);
  assert.equal(paymentFilterSchema.safeParse({ limit: "101" }).success, false);
  assert.equal(paymentFilterSchema.safeParse({ status: "unknown" }).success, false);
});

test("create-payment schema strips client-supplied reference", () => {
  const result = createPaymentSchema.safeParse({
    amount: 1500, currency: "BRL", description: "Pedido de teste", method: "pix", reference: "ref-123",
  });
  // This assertion captures current Zod behavior so a future schema change is deliberate.
  assert.equal(result.success, true);
  assert.equal(result.data.reference, undefined);
});
