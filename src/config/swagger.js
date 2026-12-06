import swaggerJsdoc from "swagger-jsdoc";
import env from "../config/env.js";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Rookie Fox API de pagamentos",
            version: "1.0.0",
            description: "API REST para pagamentos PIX com Stripe Checkout e autenticação JWT.",
        },
        servers: [{ url: `http://${env.IP}:${env.PORT}` }],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: ["./src/routes/*.js"],
};

export default swaggerJsdoc(options);