import PaymentService from "../services/PaymentService";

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
            res.status(201).json(newPayment);
        } catch (error) {
            next(error);
        }
    }

    async HandleUpdatePaymentStatus(req, res, next) {
        try {
            const { id, status } = req.body;
            const updatedPayment = await PaymentService.updatePaymentStatus(id, status);
            if (!updatedPayment) {
                return res.status(404).json({ message: "Payment not found" });
            }
            res.status(200).json(updatedPayment);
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
}
 export default new PaymentControll();