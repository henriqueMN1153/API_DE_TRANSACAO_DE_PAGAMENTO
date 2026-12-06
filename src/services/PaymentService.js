import {randomUUID} from "node:crypto";
import PaymentRepository from "../repositories/PaymentRepository.js";
import StripeService from "./StripeService.js";

class PaymentService {
    async createPayment(paymentData, userId) {
        const reference = randomUUID();
        const payment = await PaymentRepository.createPayment({
            ...paymentData,
            reference,
        }, userId);

        try {
            const session = await StripeService.createPaymentSession({
                ...paymentData,
                reference,
            });
            const savedPayment = await PaymentRepository.attachStripeSession(
                payment.id,
                session.id,
                typeof session.payment_intent === "string" ? session.payment_intent : null
            );
            return { payment: savedPayment, checkoutUrl: session.url };
        } catch {
            await PaymentRepository.updatePaymentStatus(payment.id, "failed");
            return { error: "Não foi possível criar o Checkout de teste na Stripe.", status: 502 };
        }
    }

    async getById(id, userId) {
        return PaymentRepository.findByIdForUser(id, userId);
    }

    async processStripeWebhook(event) {
        const session = event.data.object;
        let nextStatus = null;

        switch (event.type) {
            case "checkout.session.completed":
            case "checkout.session.async_payment_succeeded":
                if (session.payment_status === "paid") nextStatus = "paid";
                break;
            case "checkout.session.async_payment_failed":
                nextStatus = "failed";
                break;
            case "checkout.session.expired":
                nextStatus = "expired";
                break;
            default:
                break;
        }

        return PaymentRepository.processStripeEvent(event.id, event.type, session, nextStatus);
    }
}

export default new PaymentService();