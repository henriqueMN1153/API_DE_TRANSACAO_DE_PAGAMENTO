import {Router} from "express";
import PaymentControll from "../controllers/PaymentControll.js";

import {createPaymentValidationMiddleware, paymentIdSchemaValidationMiddleware, paymentFilterSchemaValidationMiddleware} from "../middlewares/paymentValidation.middleware.js";

const PaymentRoute = Router();

PaymentRoute.post("/", createPaymentValidationMiddleware, PaymentControll.HandleCreatePayment.bind(PaymentControll));
PaymentRoute.get("/:id", paymentIdSchemaValidationMiddleware, PaymentControll.HandleGetById.bind(PaymentControll));
PaymentRoute.get("/", paymentFilterSchemaValidationMiddleware, PaymentControll.HandleGetAll.bind(PaymentControll));
PaymentRoute.get("/:id/status", paymentIdSchemaValidationMiddleware, PaymentControll.HandleGetPaymentStatus.bind(PaymentControll));

export {PaymentRoute};

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Gerenciamento de pagamentos
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Payment:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: Identificador interno do pagamento no banco de dados
 *           example: 1
 *         reference:
 *           type: string
 *           description: Identificador único gerado pela própria API
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *         external_id:
 *           type: string
 *           nullable: true
 *           description: Identificador da transação no gateway de pagamento
 *           example: "txn_123456"
 *         amount:
 *           type: integer
 *           description: Valor do pagamento em centavos
 *           example: 3990
 *         currency:
 *           type: string
 *           description: Moeda utilizada no pagamento
 *           example: BRL
 *         description:
 *           type: string
 *           description: Descrição do pagamento
 *           example: "Pagamento de um produto"
 *         method:
 *           type: string
 *           enum: [pix]
 *           description: Método de pagamento
 *           example: pix
 *         status:
 *           type: string
 *           enum: [pending, paid, failed, cancelled]
 *           description: Situação atual do pagamento
 *           example: pending
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Data de criação do pagamento
 *           example: "2026-12-03T15:00:00.000Z"
 *         updated_at:
 *           type: string
 *           format: date-time
 *           description: Data da última atualização do pagamento
 *           example: "2026-12-03T15:00:00.000Z"
 *
 *     CreatePayment:
 *       type: object
 *       required:
 *         - amount
 *         - currency
 *         - description
 *         - method
 *       properties:
 *         amount:
 *           type: integer
 *           minimum: 1
 *           description: Valor do pagamento em centavos
 *           example: 3990
 *         currency:
 *           type: string
 *           enum: [BRL]
 *           description: Moeda do pagamento
 *           example: BRL
 *         description:
 *           type: string
 *           minLength: 3
 *           maxLength: 255
 *           description: Descrição do pagamento
 *           example: "Pagamento de um produto"
 *         method:
 *           type: string
 *           enum: [pix]
 *           description: Método de pagamento
 *           example: pix
 *
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Descrição do erro
 *           example: "Pagamento não encontrado"
 */

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Criar um pagamento
 *     description: >
 *       Recebe os dados de um pagamento, valida as informações,
 *       gera uma referência única, solicita a criação da transação
 *       ao gateway Juntos Se Faz e registra o pagamento no banco
 *       de dados.
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePayment'
 *     responses:
 *       201:
 *         description: Pagamento criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Dados enviados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       502:
 *         description: Falha na comunicação com o gateway de pagamento
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /payments:
 *   get:
 *     summary: Listar pagamentos
 *     description: >
 *       Retorna os pagamentos registrados no banco de dados.
 *       Permite filtrar os resultados pelo status e utilizar
 *       paginação através dos parâmetros page e limit.
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid, failed, cancelled]
 *         required: false
 *         description: Filtra os pagamentos pelo status
 *         example: pending
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         required: false
 *         description: Número da página
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         required: false
 *         description: Quantidade máxima de pagamentos por página
 *         example: 10
 *     responses:
 *       200:
 *         description: Lista de pagamentos retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Payment'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Buscar pagamento por ID
 *     description: >
 *       Localiza um pagamento através do seu identificador interno
 *       no banco de dados.
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID interno do pagamento
 *         example: 1
 *     responses:
 *       200:
 *         description: Pagamento encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Pagamento não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /payments/{id}/status:
 *   get:
 *     summary: Consultar status de um pagamento
 *     description: >
 *       Retorna exclusivamente o status atual de um pagamento,
 *       identificado pelo seu ID interno. Não realiza alterações
 *       no registro.
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID interno do pagamento
 *         example: 1
 *     responses:
 *       200:
 *         description: Status do pagamento retornado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 status:
 *                   type: string
 *                   enum: [pending, paid, failed, cancelled]
 *                   example: pending
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Pagamento não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */