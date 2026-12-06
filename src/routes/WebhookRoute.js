import {Router} from "express";
import PaymentControll from "../controllers/PaymentControll.js";
import stripeWebhookMiddleware from "../middlewares/stripeWebhook.middleware.js";

const WebhookRoute = Router();

/**
 * @swagger
 * /webhooks/:
 *   post:
 *     summary: Receber evento do Stripe
 *     description: A assinatura Stripe-Signature é validada antes do processamento. O endpoint recebe o corpo bruto enviado pelo Stripe.
 *     tags: [Pagamentos]
 *     parameters:
 *       - in: header
 *         name: Stripe-Signature
 *         required: true
 *         schema:
 *           type: string
 *         description: Assinatura que o Stripe envia junto ao webhook
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Evento Stripe. O objeto de dados varia conforme o tipo do evento.
 *     responses:
 *       200:
 *         description: Evento recebido e processado
 *       400:
 *         description: Assinatura inválida
 *       500:
 *         description: Segredo do webhook não configurado ou erro interno
 */
WebhookRoute.post("/", stripeWebhookMiddleware, PaymentControll.HandleStripeWebhook.bind(PaymentControll));

export { WebhookRoute };