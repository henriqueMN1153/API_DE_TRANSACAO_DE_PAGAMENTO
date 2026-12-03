import {Router} from "express";
import PaymentControll from "../controllers/PaymentControll.js";
import {WebhookRoute} from "./WebhookRoute.js";
import {createPaymentValidationMiddleware, paymentIdSchemaValidationMiddleware, paymentFilterSchemaValidationMiddleware} from "../middlewares/paymentValidation.middleware.js";

const PaymentRoute = Router();

PaymentRoute.post("/", createPaymentValidationMiddleware, PaymentControll.HandleCreatePayment.bind(PaymentControll));
PaymentRoute.get("/", paymentFilterSchemaValidationMiddleware, PaymentControll.HandleGetAll.bind(PaymentControll));
PaymentRoute.get("/:id/status", paymentIdSchemaValidationMiddleware, PaymentControll.HandleGetPaymentStatus.bind(PaymentControll));
PaymentRoute.get("/:id", paymentIdSchemaValidationMiddleware, PaymentControll.HandleGetById.bind(PaymentControll));
PaymentRoute.post("/:id/approve", paymentIdSchemaValidationMiddleware, PaymentControll.HandleApprovePayment.bind(PaymentControll));
PaymentRoute.post("/:id/cancel", paymentIdSchemaValidationMiddleware, PaymentControll.HandleCancelPayment.bind(PaymentControll));
PaymentRoute.post("/:id/decline", paymentIdSchemaValidationMiddleware, PaymentControll.HandleDeclinePayment.bind(PaymentControll));
PaymentRoute.use("/webhook", WebhookRoute);
export {PaymentRoute};

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Criação, consulta e atualização de pagamentos
 *
 * components:
 *   schemas:
 *     Payment:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         reference:
 *           type: string
 *           description: Referência externa enviada no payload e usada para localizar o pagamento
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *         external_id:
 *           type: string
 *           nullable: true
 *           description: Identificador da transação no gateway
 *           example: "txn_123456"
 *         amount:
 *           type: integer
 *           description: Valor em centavos
 *           example: 3990
 *         currency:
 *           type: string
 *           example: BRL
 *         description:
 *           type: string
 *           example: "Pagamento de um produto"
 *         method:
 *           type: string
 *           enum: [pix]
 *           example: pix
 *         status:
 *           type: string
 *           enum: [pending, approved, declined, failed, cancelled]
 *           example: pending
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *     CreatePayment:
 *       type: object
 *       required: [amount, currency, description, reference, method]
 *       properties:
 *         amount:
 *           type: integer
 *           minimum: 1
 *           description: Valor em centavos
 *           example: 3990
 *         currency:
 *           type: string
 *           enum: [BRL]
 *         description:
 *           type: string
 *           minLength: 3
 *           maxLength: 255
 *         reference:
 *           type: string
 *           minLength: 3
 *           maxLength: 100
 *           description: Referência do pagamento fornecida pelo cliente
 *         method:
 *           type: string
 *           enum: [pix]
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: Payment not found
 *     ValidationError:
 *       type: object
 *       properties:
 *         errors:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *               message:
 *                 type: string
 */

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Criar pagamento
 *     description: Envia o pagamento ao gateway e registra o resultado localmente. A validação atual exige `reference` no corpo.
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePayment'
 *     responses:
 *       201:
 *         description: Pagamento criado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       502:
 *         description: Erro ao comunicar com o gateway
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   get:
 *     summary: Listar pagamentos
 *     description: Retorna os pagamentos; `page` e `limit` são opcionais. A paginação só é aplicada quando ambos são informados.
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, declined, failed]
 *         description: Validado pela API, mas atualmente não aplicado como filtro
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Lista de pagamentos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Filtros inválidos
 */

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Buscar pagamento por ID interno
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "1"
 *     responses:
 *       200:
 *         description: Pagamento encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Pagamento não encontrado
 * /payments/{id}/status:
 *   get:
 *     summary: Consultar status de pagamento
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Status atual
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [pending, approved, declined, failed, cancelled]
 *       404:
 *         description: Pagamento não encontrado
 * /payments/{id}/approve:
 *   post:
 *     summary: Aprovar pagamento no gateway
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pagamento aprovado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 payment:
 *                   $ref: '#/components/schemas/Payment'
 *       404:
 *         description: Pagamento não encontrado
 *       409:
 *         description: Transição de status não permitida
 *       502:
 *         description: Erro no gateway
 * /payments/{id}/cancel:
 *   post:
 *     summary: Cancelar pagamento no gateway
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pagamento cancelado
 *       404:
 *         description: Pagamento não encontrado
 *       409:
 *         description: Transição de status não permitida
 *       502:
 *         description: Erro no gateway
 * /payments/{id}/decline:
 *   post:
 *     summary: Recusar pagamento no gateway
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pagamento recusado
 *       404:
 *         description: Pagamento não encontrado
 *       409:
 *         description: Transição de status não permitida
 *       502:
 *         description: Erro no gateway
 */
