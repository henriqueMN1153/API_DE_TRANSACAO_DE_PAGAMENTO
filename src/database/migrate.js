import db from './connection.js';

export default async function migrate() {
    await db.exec('PRAGMA foreign_keys = ON');
    await db.exec(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            senha TEXT NOT NULL,
            criado_em TEXT NOT NULL,
            atualizado_em TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference TEXT NOT NULL UNIQUE,
            user_id INTEGER NOT NULL,
            amount INTEGER NOT NULL CHECK (amount >= 50),
            currency TEXT NOT NULL DEFAULT 'brl',
            description TEXT,
            method TEXT NOT NULL DEFAULT 'pix',
            status TEXT NOT NULL DEFAULT 'pending',
            stripe_checkout_session_id TEXT UNIQUE,
            stripe_payment_intent_id TEXT UNIQUE,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES usuarios(id)
        );

        CREATE TABLE IF NOT EXISTS stripe_events (
            event_id TEXT PRIMARY KEY,
            event_type TEXT NOT NULL,
            processed_at TEXT NOT NULL
        );
    `);
    console.log("Tabelas 'usuarios', 'payments' e 'stripe_events' prontas.");
}