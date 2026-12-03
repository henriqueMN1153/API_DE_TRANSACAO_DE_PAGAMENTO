import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import PaymentService from "../src/services/PaymentService.js";
import PaymentRepository from "../src/repositories/PaymentRepository.js";
import JuntoSeFazService from "../src/services/JuntoSeFazService.js";

const originals = [];

function stub(target, key, implementation) {
  originals.push({ target, key, value: target[key] });
  target[key] = implementation;
}

afterEach(() => {
  for (const { target, key, value } of originals.splice(0).reverse()) target[key] = value;
});

const pendingPayment = { id: 7, reference: "ref-7", external_id: "gateway-7", status: "pending" };

test("getAll and getById delegate to the repository", async () => {
  const page = { page: 2, limit: 10 };
  stub(PaymentRepository, "findAll", async (input) => input);
  stub(PaymentRepository, "findById", async (id) => ({ id }));

  assert.deepEqual(await PaymentService.getAll(page), page);
  assert.deepEqual(await PaymentService.getById(12), { id: 12 });
});

test("createPayment sends a generated reference and stores a pending payment", async () => {
  const input = { amount: 1500, currency: "BRL", description: "Pedido", method: "pix" };
  let sent;
  stub(JuntoSeFazService, "createPayment", async (payload) => { sent = payload; return { id: "gw-1" }; });
  stub(PaymentRepository, "createPayment", async (payload) => payload);

  const result = await PaymentService.createPayment(input);
  assert.equal(sent.reference, result.reference);
  assert.notEqual(result.reference, undefined);
  assert.deepEqual(result, { ...input, reference: sent.reference, external_id: "gw-1", status: "pending" });
});

test("createPayment maps gateway failures to HTTP 502", async () => {
  stub(JuntoSeFazService, "createPayment", async () => ({ error: "gateway unavailable" }));
  const result = await PaymentService.createPayment({ amount: 1 });
  assert.deepEqual(result, { error: "gateway unavailable", status: 502 });
});

test("processWebhook returns null when the reference is unknown", async () => {
  stub(PaymentRepository, "findByReference", async () => null);
  assert.equal(await PaymentService.processWebhook({ reference: "unknown", status: "approved" }), null);
});

test("processWebhook rejects unknown and duplicate statuses", async () => {
  stub(PaymentRepository, "findByReference", async () => pendingPayment);
  assert.deepEqual(await PaymentService.processWebhook({ reference: "ref-7", status: "other" }), {
    error: "Invalid status value", status: 400,
  });
  assert.deepEqual(await PaymentService.processWebhook({ reference: "ref-7", status: "pending" }), {
    error: "Status is already set to the provided value", status: 400,
  });
});

test("processWebhook updates a valid transition and blocks terminal transitions", async () => {
  stub(PaymentRepository, "findByReference", async () => pendingPayment);
  stub(PaymentRepository, "updatePaymentStatus", async (id, status) => ({ id, status }));
  assert.deepEqual(await PaymentService.processWebhook({ reference: "ref-7", status: "approved" }), {
    id: 7, status: "approved",
  });

  stub(PaymentRepository, "findByReference", async () => ({ ...pendingPayment, status: "approved" }));
  assert.deepEqual(await PaymentService.processWebhook({ reference: "ref-7", status: "declined" }), {
    error: "Payment status transition not allowed", status: 409,
  });
});

test("approvePayment contacts the gateway and updates status", async () => {
  stub(PaymentRepository, "findById", async () => pendingPayment);
  stub(JuntoSeFazService, "approvePayment", async (id) => ({ id, status: "approved" }));
  stub(PaymentRepository, "updatePaymentStatus", async (id, status) => ({ id, status }));
  assert.deepEqual(await PaymentService.approvePayment(7), { id: 7, status: "approved" });
});

test("approvePayment handles missing payments, forbidden transitions and gateway errors", async () => {
  stub(PaymentRepository, "findById", async () => null);
  assert.equal(await PaymentService.approvePayment(7), null);

  stub(PaymentRepository, "findById", async () => ({ ...pendingPayment, status: "approved" }));
  assert.deepEqual(await PaymentService.approvePayment(7), { error: "Payment status transition not allowed", status: 409 });

  stub(PaymentRepository, "findById", async () => pendingPayment);
  stub(JuntoSeFazService, "approvePayment", async () => ({ error: "gateway unavailable" }));
  assert.deepEqual(await PaymentService.approvePayment(7), { error: "gateway unavailable", status: 502 });
});

for (const [method, gatewayMethod, targetStatus] of [
  ["cancelPayment", "cancelPayment", "cancelled"],
  ["declinePayment", "declinePayment", "declined"],
]) {
  test(`${method} sends the external ID to the gateway and saves ${targetStatus}`, async () => {
    stub(PaymentRepository, "findById", async () => pendingPayment);
    let receivedId;
    stub(JuntoSeFazService, gatewayMethod, async (id) => { receivedId = id; return { status: targetStatus }; });
    stub(PaymentRepository, "updatePaymentStatus", async (id, status) => ({ id, status }));

    assert.deepEqual(await PaymentService[method](7), { id: 7, status: targetStatus });
    assert.equal(receivedId, pendingPayment.external_id);
  });
}
