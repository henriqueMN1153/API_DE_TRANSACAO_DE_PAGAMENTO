import test from "node:test";
import assert from "node:assert/strict";
import {
    paymentValidationMiddleware,
    paymentIdValidationMiddleware,
} from "../src/middlewares/paymentValidation.middleware.js";

function responseDouble() {
    return {
        statusCode: undefined,
        body: undefined,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
}

test("payment middleware normalizes a valid amount and calls next", () => {
    const req = { body: { amount: "1500", description: "Pedido" } };
    let called = false;

    paymentValidationMiddleware(req, responseDouble(), () => { called = true; });

    assert.equal(called, true);
    assert.equal(req.body.amount, 1500);
});

test("payment middleware returns field errors for invalid input", () => {
    const req = { body: { amount: 10 } };
    const res = responseDouble();
    let called = false;

    paymentValidationMiddleware(req, res, () => { called = true; });

    assert.equal(called, false);
    assert.equal(res.statusCode, 400);
    assert.ok(res.body.errors.some((error) => error.field === "amount"));
});

test("payment ID middleware converts a valid route ID to a number", () => {
    const req = { params: { id: "42" } };
    let called = false;

    paymentIdValidationMiddleware(req, responseDouble(), () => { called = true; });

    assert.equal(called, true);
    assert.equal(req.params.id, 42);
});

test("payment ID middleware returns 400 for an invalid ID", () => {
    const req = { params: { id: "0" } };
    const res = responseDouble();
    let called = false;

    paymentIdValidationMiddleware(req, res, () => { called = true; });

    assert.equal(called, false);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.errors[0].field, "id");
});