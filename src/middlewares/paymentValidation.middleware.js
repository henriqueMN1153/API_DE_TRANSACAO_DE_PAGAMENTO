import { PaymentSchema, PaymentIdSchema } from "../schemas/PaymentSchema.js";

function sendValidationErrors(res, error) {
    return res.status(400).json({
        errors: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        })),
    });
}

function paymentValidationMiddleware(req, res, next) {
    const result = PaymentSchema.safeParse(req.body);
    if (!result.success) return sendValidationErrors(res, result.error);
    req.body = result.data;
    return next();
}

function paymentIdValidationMiddleware(req, res, next) {
    const result = PaymentIdSchema.safeParse(req.params);
    if (!result.success) return sendValidationErrors(res, result.error);
    req.params = result.data;
    return next();
}

export { paymentValidationMiddleware, paymentIdValidationMiddleware };