import {Router} from "express";
import PaymentControll from "../controllers/PaymentControll.js";

import {createPaymentValidationMiddleware, paymentIdSchemaValidationMiddleware, paymentFilterSchemaValidationMiddleware} from "../middlewares/paymentValidation.middleware.js";

const WebhookRoute = Router();


export {PaymentRoute};