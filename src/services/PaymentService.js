import {randomUUID} from "node:crypto";
import PaymentRepository from "../repositories/PaymentRepository.js";
import JuntosSeFazService from "./JuntoSeFazService.js";

class PaymentService {
    #canChangeStatus(payment, status) { 
        if(payment.status === "approved" && status !== "cancelled") {
            return false;
        }
        if(payment.status === "declined" || payment.status === "failed" || payment.status === "cancelled") {
            return false;
        }
        return true;
    }

    async getAll(pageData) {
        return PaymentRepository.findAll(pageData);
    }

    async getById(id) {
        return PaymentRepository.findById(id);
    }

    async getByReference(reference) {
        return PaymentRepository.findByReference(reference);
    }

    async createPayment(paymentData) {
        const reference = randomUUID();

        const gatewayResponse = await JuntosSeFazService.createPayment({
            ...paymentData,
            reference
        });


        if (gatewayResponse.error) {
            return { error: gatewayResponse.error, status: 502 };
        }

        const paymentWithReference = {
            ...paymentData,
            reference,
            external_id: gatewayResponse.id,
            status: "pending",
        };

        return PaymentRepository.createPayment(paymentWithReference);
    }


    async processWebhook(paymentData) {
        const { reference, status } = paymentData;
        const existingPayment = await this.getByReference(reference);
        if(!existingPayment) {
            return null;
        }


        const validStatuses = ["pending", "approved", "declined", "failed", "cancelled"];

        if(!validStatuses.includes(status)) {
            return { error: "Invalid status value", status: 400 };
        }

        if(existingPayment.status === status) {
            return { error: "Status is already set to the provided value", status: 400 };
        }

        if(this.#canChangeStatus(existingPayment, status) === false) {
            return { error: "Payment status transition not allowed", status: 409 };
        }
        return PaymentRepository.updatePaymentStatus(existingPayment.id, status);
    }


    async approvePayment(id) {
        const payment = await this.getById(id);
        if (!payment) {
            return null;
        }

        if(this.#canChangeStatus(payment, "approved") === false) {
            return { error: "Payment status transition not allowed", status: 409 };
        }
        const gatewayResponse = await JuntosSeFazService.approvePayment(payment.external_id);
        
        if (gatewayResponse.error) {
            return { error: gatewayResponse.error, status: 502 };
        }


        return PaymentRepository.updatePaymentStatus(payment.id, gatewayResponse.status);
    }

    async cancelPayment(id) {
        const payment = await this.getById(id);
        if (!payment) {
            return null;
        }
        
        if(this.#canChangeStatus(payment, "cancelled") === false) {
            return { error: "Payment status transition not allowed", status: 409 };
        }

        const gatewayResponse = await JuntosSeFazService.cancelPayment(payment.external_id);
        if (gatewayResponse.error) {
            return { error: gatewayResponse.error, status: 502 };
        }

        return PaymentRepository.updatePaymentStatus(payment.id, gatewayResponse.status);
    }

    async declinePayment(id) {
        const payment = await this.getById(id);
        if (!payment) {
            return null;
        }
        if(this.#canChangeStatus(payment, "declined") === false) {
            return { error: "Payment status transition not allowed", status: 409 };
        }
        const gatewayResponse = await JuntosSeFazService.declinePayment(payment.external_id);
        if (gatewayResponse.error) {
            return { error: gatewayResponse.error, status: 502 };
        }

        return PaymentRepository.updatePaymentStatus(payment.id, gatewayResponse.status);
    }

}
export default new PaymentService();