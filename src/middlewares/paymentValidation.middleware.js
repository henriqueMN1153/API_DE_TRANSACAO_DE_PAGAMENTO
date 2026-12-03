import {createPaymentSchema, paymentIdSchema, paymentFilterSchema} from "../schemas/PaymentSchema.js"

function createPaymentValidationMiddleware(req, res,next) {

    const result = createPaymentSchema.safeParse(req.body);

    if(!result.success){
        return res.status(400).json({
            errors: result.error.issues.map(issue =>({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
    }
    req.body = result.data;
    next();
};

function paymentIdSchemaValidationMiddleware(req, res,next) {

    const result = paymentIdSchema.safeParse(req.params);

    if(!result.success){
        return res.status(400).json({
            errors: result.error.issues.map(issue =>({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
    }
    req.body = result.data;
    next();
};

function paymentFilterSchemaValidationMiddleware(req, res,next) {
    const result = paymentFilterSchema.safeParse(req.query);

    if(!result.success){
        return res.status(400).json({
            errors: result.error.issues.map(issue =>({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
    }
    req.body = result.data;
    next();

}



export {createPaymentValidationMiddleware, paymentIdSchemaValidationMiddleware, paymentFilterSchemaValidationMiddleware};