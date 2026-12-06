import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import PaymentService from "../src/services/PaymentService.js";
import PaymentRepository from "../src/repositories/PaymentRepository.js";
import StripeService from "../src/services/StripeService.js";

const originals = [];

function stub(target, key, implementation) {
    originals.push({ target, key, value: target[key] });
    target[key] = implementation;
}

afterEach(() => {
    for (const { target, key, value } of originals.splice(0).reverse()) {
        target[key] = value;
    }
});

test("createPayment saves a pending payment and returns the Stripe Checkout URL", async () => {
    const paymentData = { amount: 1500, description: "Pedido de teste" };
    let savedPaymentData;
    let stripeData;
    let attachedSession;

    stub(PaymentRepository, "createPayment", async (data, userId) => {
        savedPaymentData = { ...data, userId };
        return { id: 7, ...savedPaymentData, status: "pending" };
    });
    stub(StripeService, "createPaymentSession", async (data) => {
        stripeData = data;
        return { id: "cs_test_7", url: "https://checkout.stripe.test/session", payment_intent: "pi_test_7" };
    });
    stub(PaymentRepository, "attachStripeSession", async (...args) => {
        attachedSession = args;
        return { id: args[0], ...savedPaymentData, status: "pending", stripe_checkout_session_id: args[1] };
    });

    const result = await PaymentService.createPayment(paymentData, 3);

    assert.equal(savedPaymentData.userId, 3);
    assert.equal(result.payment.status, "pending");
    assert.equal(stripeData.reference, savedPaymentData.reference);
    assert.deepEqual(attachedSession, [7, "cs_test_7", "pi_test_7"]);
    assert.equal(result.checkoutUrl, "https://checkout.stripe.test/session");
    assert.equal(result.payment.id, 7);
});

test("createPayment returns an error and marks the local payment failed if Stripe fails", async () => {
    stub(PaymentRepository, "createPayment", async () => ({ id: 9, status: "pending" }));
    stub(StripeService, "createPaymentSession", async () => { throw new Error("Stripe unavailable"); });
    let failedPaymentId;
    stub(PaymentRepository, "updatePaymentStatus", async (id, status) => {
        failedPaymentId = id;
        assert.equal(status, "failed");
    });

    const result = await PaymentService.createPayment({ amount: 1500 }, 4);

    assert.deepEqual(result, {
        error: "Não foi possível criar o Checkout de teste na Stripe.",
        status: 502,
    });
    assert.equal(failedPaymentId, 9);
});

test("getById only looks up a payment belonging to the requested user", async () => {
    let received;
    stub(PaymentRepository, "findByIdForUser", async (...args) => {
        received = args;
        return { id: args[0], user_id: args[1] };
    });

    assert.deepEqual(await PaymentService.getById(7, 3), { id: 7, user_id: 3 });
    assert.deepEqual(received, [7, 3]);
});

test("webhook maps Stripe payment events to local statuses", async () => {
    const cases = [
        ["checkout.session.completed", "paid", "paid"],
        ["checkout.session.completed", "unpaid", null],
        ["checkout.session.async_payment_succeeded", "paid", "paid"],
        ["checkout.session.async_payment_failed", "unpaid", "failed"],
        ["checkout.session.expired", "unpaid", "expired"],
        ["customer.updated", "unpaid", null],
    ];

    for (const [type, paymentStatus, expectedStatus] of cases) {
        let received;
        stub(PaymentRepository, "processStripeEvent", async (...args) => {
            received = args;
            return { duplicate: false };
        });
        const session = { id: "cs_test_1", payment_status: paymentStatus };
        const event = { id: `evt_${type}`, type, data: { object: session } };

        await PaymentService.processStripeWebhook(event);

        assert.deepEqual(received, [event.id, type, session, expectedStatus]);
    }
});