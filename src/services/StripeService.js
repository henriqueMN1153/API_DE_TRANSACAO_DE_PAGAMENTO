import {randomInt} from "node:crypto";
import env from "../config/env.js";
import stripeClient from "../config/stripeClient.js";

function createIntegrationIdentifier() {
    const suffix = Array.from({ length: 8 }, () => String.fromCharCode(97 + randomInt(26))).join("");
    return `rookiefox_${suffix}`;
}

class StripeService {
    async createPaymentSession({ amount, description, reference }) {
        const appUrl = `http://${env.IP}:${env.PORT}`;
        const session = await stripeClient.checkout.sessions.create(
            {
                mode: "payment",
                ui_mode: "hosted_page",
                integration_identifier: createIntegrationIdentifier(),
                client_reference_id: reference,
                allowed_payment_method_types: ["pix"],
                line_items: [
                    {
                        price_data: {
                            currency: "brl",
                            product_data: {
                                name: description || "Pagamento Rookie Fox",
                            },
                            unit_amount: amount,
                        },
                        quantity: 1,
                    },
                ],
                success_url: `${appUrl}/api-docs?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${appUrl}/api-docs?checkout=cancelled`,
            },
            { idempotencyKey: `checkout-${reference}` }
        );

        if (!session.url) throw new Error("Stripe não retornou a URL do Checkout.");
        return session;
    }
}

export default new StripeService();