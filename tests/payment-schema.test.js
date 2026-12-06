import test from "node:test";
import assert from "node:assert/strict";
import { PaymentSchema, PaymentIdSchema } from "../src/schemas/PaymentSchema.js";

test("schema accepts an amount in cents and an optional description", () => {
    const result = PaymentSchema.safeParse({ amount: "1500", description: "Pedido de teste" });

    assert.equal(result.success, true);
    assert.equal(result.data.amount, 1500);
    assert.equal(result.data.description, "Pedido de teste");
});

test("schema rejects amounts below the PIX minimum or with decimal cents", () => {
    assert.equal(PaymentSchema.safeParse({ amount: 49 }).success, false);
    assert.equal(PaymentSchema.safeParse({ amount: 50.5 }).success, false);
});

test("schema rejects descriptions longer than 255 characters", () => {
    assert.equal(PaymentSchema.safeParse({ amount: 500, description: "a".repeat(256) }).success, false);
});

test("payment ID schema coerces positive integer strings", () => {
    const result = PaymentIdSchema.safeParse({ id: "12" });

    assert.equal(result.success, true);
    assert.equal(result.data.id, 12);
});

test("payment ID schema rejects zero, negative and fractional IDs", () => {
    for (const id of ["0", "-1", "1.5", "abc"]) {
        assert.equal(PaymentIdSchema.safeParse({ id }).success, false);
    }
});