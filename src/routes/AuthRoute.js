import {Router} from "express";
import AuthControll from "../controllers/AuthControll.js";
import usuarioValidationMiddleware from "../middlewares/usuarioValidation.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const AuthRoute = Router();

/**
 * @swagger
 * tags:
 *   name: Autenticação
 *   description: Cadastro, login e atualização de usuário
 * components:
 *   schemas:
 *     UsuarioDados:
 *       type: object
 *       required: [nome, email, password]
 *       properties:
 *         nome:
 *           type: string
 *           example: Usuário de teste
 *         email:
 *           type: string
 *           format: email
 *           example: teste@example.com
 *         password:
 *           type: string
 *           minLength: 8
 *           maxLength: 12
 *           example: Teste123
 *     UsuarioResposta:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         nome:
 *           type: string
 *         email:
 *           type: string
 *         token:
 *           type: string
 *           description: JWT válido por um dia
 *     Erro:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *     ErrosValidacao:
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
 * /auth/register:
 *   post:
 *     summary: Criar usuário
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UsuarioDados"
 *     responses:
 *       201:
 *         description: Usuário criado; retorna usuário e token JWT
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UsuarioResposta"
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrosValidacao"
 *       409:
 *         description: E-mail já cadastrado
 *       500:
 *         description: Erro interno
 */
AuthRoute.post("/register", usuarioValidationMiddleware, AuthControll.register.bind(AuthControll));

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Fazer login
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login efetuado; retorna usuário e token JWT
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/UsuarioResposta"
 *       400:
 *         description: E-mail ou senha ausente
 *       401:
 *         description: E-mail ou senha inválidos
 */
AuthRoute.post("/login", AuthControll.login.bind(AuthControll));

/**
 * @swagger
 * /auth/update:
 *   put:
 *     summary: Atualizar usuário autenticado
 *     tags: [Autenticação]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UsuarioDados"
 *     responses:
 *       200:
 *         description: Dados atualizados
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Token ausente ou inválido
 *       404:
 *         description: Usuário não encontrado
 *       409:
 *         description: E-mail já está em uso
 */
AuthRoute.put("/update", authMiddleware, usuarioValidationMiddleware, AuthControll.update.bind(AuthControll));

export default AuthRoute;