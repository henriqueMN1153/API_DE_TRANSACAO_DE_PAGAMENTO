import AuthService from "../services/AuthService.js";
import AppError from "../utils/AppError.js";

class AuthControll {
    async login(req, res, next) {
        try {
            const { email, password } = req.body ?? {};
            if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
                throw new AppError("Email e senha são obrigatórios", 400);
            }

            const user = await AuthService.login(email.trim(), password);
            if (!user) throw new AppError("Email ou senha inválidos", 401);
            return res.status(200).json(user);
        } catch (error) {
            return next(error);
        }
    }

    async register(req, res, next) {
        try {
            const { nome, email, password } = req.body;
            const user = await AuthService.register(nome, email, password);
            if (user.error) throw new AppError(user.error, user.status);
            return res.status(201).json(user);
        } catch (error) {
            return next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { nome, email, password } = req.body;
            const result = await AuthService.update(nome, email, password, req.userId);
            if (result.error) throw new AppError(result.error, result.status);
            return res.status(200).json(result);
        } catch (error) {
            return next(error);
        }
    }
}

export default new AuthControll();