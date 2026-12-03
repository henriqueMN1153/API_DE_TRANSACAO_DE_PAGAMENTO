import PaymentRepository from "../repositories/PaymentRepository";

class PaymentService {
    getAll(pageData) {
        return PaymentRepository.findAll(pageData);
    }

    getById(id) {
        return PaymentRepository.findById(id);
    }

    getByReference(reference) {
        return PaymentRepository.findByReference(reference);
    }

    createPayment(paymentData) {
        return PaymentRepository.createPayment(paymentData);
    }

    updatePaymentStatus(id, status) {
        return PaymentRepository.updatePaymentStatus(id, status);
    }
}
export default new PaymentService();