import {Router} from "express";
import PaymentControll from "../controllers/PaymentControll.js";
import {createPaymentValidationMiddleware} from "../middlewares/paymentValidation.middleware.js";

const WebhookRoute = Router({mergeParams: true});

WebhookRoute.post("/", createPaymentValidationMiddleware, PaymentControll.HandlePaymentWebhook.bind(PaymentControll));

export {WebhookRoute};