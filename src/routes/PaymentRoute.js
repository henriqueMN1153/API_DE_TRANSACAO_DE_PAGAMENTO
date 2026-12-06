import {Router} from "express";
import PaymentControll from "../controllers/PaymentControll.js";
import {
    paymentIdValidationMiddleware,
    paymentValidationMiddleware,
} from "../middlewares/paymentValidation.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const PaymentRoute = Router();
PaymentRoute.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Pagamentos
 *   description: Criação e consulta de pagamentos PIX
 * components:
 *   schemas:
 *     CriarPagamento:
 *       type: object
 *       required: [amount]
 *       properties:
 *         amount:
 *           type: integer
 *           minimum: 50
 *           description: Valor em centavos. 3990 representa R$ 39,90.
 *           example: 3990
 *         description:
 *           type: string
 *           maxLength: 255
 *           example: Pagamento de teste
 *     Pagamento:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         reference:
 *           type: string
 *         user_id:
 *           type: integer
 *         amount:
 *           type: integer
 *           example: 3990
 *         currency:
 *           type: string
 *           example: brl
 *         description:
 *           type: string
 *           nullable: true
 *         method:
 *           type: string
 *           example: pix
 *         status:
 *           type: string
 *           enum: [pending, paid, failed, expired]
 *         stripe_checkout_session_id:
 *           type: string
 *           nullable: true
 *         stripe_payment_intent_id:
 *           type: string
 *           nullable: true
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *     ErroPagamento:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 */

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Criar pagamento PIX
 *     tags: [Pagamentos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CriarPagamento"
 *     responses:
 *       201:
 *         description: Pagamento criado; a resposta inclui a URL do Checkout Stripe
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 payment:
 *                   $ref: "#/components/schemas/Pagamento"
 *                 checkout_url:
 *                   type: string
 *                   format: uri
 *       400:
 *         description: Valor ou descrição inválidos
 *       401:
 *         description: Token ausente ou inválido
 *       502:
 *         description: Não foi possível criar o Checkout
 */
PaymentRoute.post("/", paymentValidationMiddleware, PaymentControll.HandleCreatePayment.bind(PaymentControll));

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Consultar pagamento
 *     tags: [Pagamentos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Pagamento encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/Pagamento"
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token ausente ou inválido
 *       404:
 *         description: Pagamento não encontrado
 */
PaymentRoute.get("/:id", paymentIdValidationMiddleware, PaymentControll.HandleGetById.bind(PaymentControll));

/**
 * @swagger
 * /payments/{id}/status:
 *   get:
 *     summary: Consultar status do pagamento
 *     tags: [Pagamentos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Status atual do pagamento
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [pending, paid, failed, expired]
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token ausente ou inválido
 *       404:
 *         description: Pagamento não encontrado
 */
PaymentRoute.get("/:id/status", paymentIdValidationMiddleware, PaymentControll.HandleGetPaymentStatus.bind(PaymentControll));

export { PaymentRoute };