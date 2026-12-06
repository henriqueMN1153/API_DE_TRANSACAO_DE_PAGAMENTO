import PaymentService from "../services/PaymentService.js";
import AppError from "../utils/AppError.js";

class PaymentControll {
    async HandleCreatePayment(req, res, next) {
        try {
            const result = await PaymentService.createPayment(req.body, req.userId);
            if (result.error) throw new AppError(result.error, result.status);
            return res.status(201).json({
                payment: result.payment,
                checkout_url: result.checkoutUrl,
            });
        } catch (error) {
            return next(error);
        }
    }

    async HandleGetById(req, res, next) {
        try {
            const payment = await PaymentService.getById(req.params.id, req.userId);
            if (!payment) throw new AppError("Pagamento não encontrado", 404);
            return res.status(200).json(payment);
        } catch (error) {
            return next(error);
        }
    }

    async HandleGetPaymentStatus(req, res, next) {
        try {
            const payment = await PaymentService.getById(req.params.id, req.userId);
            if (!payment) throw new AppError("Pagamento não encontrado", 404);
            return res.status(200).json({ status: payment.status });
        } catch (error) {
            return next(error);
        }
    }

    async HandleStripeWebhook(req, res, next) {
        try {
            await PaymentService.processStripeWebhook(req.stripeEvent);
            return res.sendStatus(200);
        } catch (error) {
            return next(error);
        }
    }
}

export default new PaymentControll();