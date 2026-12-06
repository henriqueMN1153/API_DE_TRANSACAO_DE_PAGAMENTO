import db from '../database/connection.js';

class AuthRepository {
    async findByEmail(email) {
        return (await db.get('SELECT * FROM usuarios WHERE email = ?', [email])) ?? null;
    }

    async findById(id) {
        return (await db.get('SELECT * FROM usuarios WHERE id = ?', [id])) ?? null;
    }

    async create(userData) {
        const now = new Date().toISOString();
        const result = await db.run(
            'INSERT INTO usuarios (nome, email, senha, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?)',
            [userData.nome, userData.email, userData.password, now, now]
        );
        return this.findById(result.lastID);
    }

    async update(userData, userId) {
        const now = new Date().toISOString();
        await db.run(
            'UPDATE usuarios SET nome = ?, email = ?, senha = ?, atualizado_em = ? WHERE id = ?',
            [userData.nome, userData.email, userData.password, now, userId]
        );
        return this.findById(userId);
    }
}

export default new AuthRepository();