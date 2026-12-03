import PaymentService from "../services/PaymentService.js";
import AppError from "../utils/AppError.js";

class PaymentControll {
    async HandleGetAll(req, res, next) {
        try {
            const pageData = req.body;
            const payments = await PaymentService.getAll(pageData);
            res.status(200).json(payments);
        } catch (error) {
            next(error);          
        }   
    }

    async HandleGetById(req, res, next) {
        try {
            const { id } = req.body;
            const payment = await PaymentService.getById(id);
            if (!payment) {
                return res.status(404).json({ message: "Payment not found" });
            }
            res.status(200).json(payment);
        } catch (error) {
            next(error);
        }
    }


    async HandleCreatePayment(req, res, next) {
        try {
            const paymentData = req.body;
            const newPayment = await PaymentService.createPayment(paymentData);
            if (newPayment.error) {
                throw new AppError(newPayment.error, newPayment.status);
            }
            res.status(201).json(newPayment);
        } catch (error) {
            next(error);
        }
    }

    async HandleApprovePayment(req, res, next) {
        try {
            const { id } = req.body;
            const result = await PaymentService.approvePayment(id);
            if (!result) {
                throw new AppError("Payment not found", 404);
            }
            if (result && result.error) {
                throw new AppError(result.error, result.status);
            }
            res.status(200).json({ message: "Payment approved successfully", payment: result });
        } catch (error) {
            next(error);
        }
    }

    async HandleCancelPayment(req, res, next) {
        try {
            const { id } = req.body;
            const result = await PaymentService.cancelPayment(id);
            if (!result) {
                throw new AppError("Payment not found", 404);
            }
            if (result && result.error) {
                throw new AppError(result.error, result.status);
            }
            res.status(200).json({ message: "Payment cancelled successfully", payment: result });
        } catch (error) {
            next(error);
        }   
    }

    async HandleDeclinePayment(req, res, next) {
        try {
            const { id } = req.body;
            const result = await PaymentService.declinePayment(id);
            if (!result) {
                throw new AppError("Payment not found", 404);
            }
            if (result && result.error) {
                throw new AppError(result.error, result.status);
            }
            res.status(200).json({ message: "Payment declined successfully", payment: result });
        } catch (error) {
            next(error);
        }
    }

    async HandleGetPaymentStatus(req, res, next) {  
        try {
            const { id } = req.body;
            const payment = await PaymentService.getById(id);
            if (!payment) {
                return res.status(404).json({ message: "Payment not found" });
            }
            res.status(200).json({ status: payment.status });
        } catch (error) {
            next(error);
        }
    }

    async HandlePaymentWebhook(req, res, next) {
        try {
            const paymentData = req.body;
            if (!paymentData.reference || !paymentData.status) {
                throw new AppError("Missing required fields: reference and status", 400);
            }
            const result = await PaymentService.processWebhook(paymentData);
            if(!result) {
                throw new AppError("Payment not found", 404);
            }
            if (result && result.error) {
                throw new AppError(result.error, result.status);
            }
            
            res.status(200).json({ message: "Payment status updated successfully", payment: result });
        } catch (error) {
            next(error);
        }
    }
}
 export default new PaymentControll();