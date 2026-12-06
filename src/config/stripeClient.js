import Stripe from "stripe";
import env from "./env.js";

if (!env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY não está configurada.");
}

const stripeClient = new Stripe(env.STRIPE_SECRET_KEY);

export default stripeClient;