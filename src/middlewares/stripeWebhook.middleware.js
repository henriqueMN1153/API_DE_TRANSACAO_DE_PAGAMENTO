import stripeClient from "../config/stripeClient.js";
import env from "../config/env.js";

export default function stripeWebhookMiddleware(req, res, next) {
    if (!env.STRIPE_WEBHOOK_SECRET) {
        return res.status(500).json({ error: "STRIPE_WEBHOOK_SECRET não está configurada." });
    }

    try {
        const signature = req.headers["stripe-signature"];
        req.stripeEvent = stripeClient.webhooks.constructEvent(
            req.body,
            signature,
            env.STRIPE_WEBHOOK_SECRET
        );
        return next();
    } catch {
        return res.status(400).json({ error: "Assinatura do webhook Stripe inválida." });
    }
}