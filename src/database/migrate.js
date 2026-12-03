import db from '../database/connection.js';


export default async function migrate() {
    await db.exec(`
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY, 
            reference_id TEXT NOT NULL UNIQUE,
            external_id TEXT NOT NULL,
            amount INTEGER NOT NULL,
            currency TEXT NOT NULL,
            description TEXT NOT NULL,
            method TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    `);
    console.log("Tabela 'payments' criada com sucesso!");
}
