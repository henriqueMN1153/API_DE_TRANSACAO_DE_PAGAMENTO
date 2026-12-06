import AuthRepository from "../repositories/AuthRepository.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import env from "../config/env.js";

class AuthService {
    #createToken(user) {
        if (!env.JWT_SECRET) throw new Error("JWT_SECRET não está configurada.");
        return jwt.sign({ id: user.id }, env.JWT_SECRET, { expiresIn: "1d" });
    }

    async login(email, password) {
        const user = await AuthRepository.findByEmail(email);
        if (!user || !(await bcrypt.compare(password, user.senha))) return null;
        return { id: user.id, nome: user.nome, email: user.email, token: this.#createToken(user) };
    }

    async register(nome, email, password) {
        const existingUser = await AuthRepository.findByEmail(email);
        if (existingUser) return { error: "Usuário já existente", status: 409 };

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await AuthRepository.create({ nome, email, password: hashedPassword });
        return { id: user.id, nome: user.nome, email: user.email, token: this.#createToken(user) };
    }

    async update(nome, email, password, userId) {
        const user = await AuthRepository.findById(userId);
        if (!user) return { error: "Usuário inexistente", status: 404 };

        const userWithEmail = await AuthRepository.findByEmail(email);
        if (userWithEmail && userWithEmail.id !== userId) {
            return { error: "Email já está em uso", status: 409 };
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const updatedUser = await AuthRepository.update(
            { nome, email, password: hashedPassword },
            userId
        );
        return { nome: updatedUser.nome, email: updatedUser.email };
    }
}

export default new AuthService();