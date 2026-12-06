import db from "../database/connection.js";

class PaymentRepository {
    async createPayment(paymentData, userId) {
        const now = new Date().toISOString();
        const result = await db.run(
            `INSERT INTO payments
                (reference, user_id, amount, currency, description, method, status, created_at, updated_at)
             VALUES (?, ?, ?, 'brl', ?, 'pix', 'pending', ?, ?)`,
            [paymentData.reference, userId, paymentData.amount, paymentData.description ?? null, now, now]
        );
        return this.findById(result.lastID);
    }

    async attachStripeSession(paymentId, sessionId, paymentIntentId = null) {
        const now = new Date().toISOString();
        await db.run(
            `UPDATE payments
             SET stripe_checkout_session_id = ?, stripe_payment_intent_id = ?, updated_at = ?
             WHERE id = ?`,
            [sessionId, paymentIntentId, now, paymentId]
        );
        return this.findById(paymentId);
    }

    async findById(id) {
        return (await db.get('SELECT * FROM payments WHERE id = ?', [id])) ?? null;
    }

    async findByIdForUser(id, userId) {
        return (await db.get('SELECT * FROM payments WHERE id = ? AND user_id = ?', [id, userId])) ?? null;
    }

    async updatePaymentStatus(id, status) {
        await db.run(
            'UPDATE payments SET status = ?, updated_at = ? WHERE id = ?',
            [status, new Date().toISOString(), id]
        );
        return this.findById(id);
    }

    async processStripeEvent(eventId, eventType, session, nextStatus) {
        await db.exec('BEGIN IMMEDIATE TRANSACTION');
        try {
            const alreadyProcessed = await db.get('SELECT event_id FROM stripe_events WHERE event_id = ?', [eventId]);
            if (alreadyProcessed) {
                await db.exec('COMMIT');
                return { duplicate: true };
            }

            if (nextStatus) {
                const payment = await db.get(
                    `SELECT id, amount, currency, status FROM payments
                     WHERE stripe_checkout_session_id = ? OR reference = ?`,
                    [session.id, session.client_reference_id]
                );
                if (!payment) throw new Error("Não foi encontrado pagamento local para o evento Stripe.");
                if (payment.amount !== session.amount_total || payment.currency !== session.currency) {
                    throw new Error("Valor ou moeda da sessão Stripe não corresponde ao pagamento local.");
                }

                if (payment.status === 'pending') {
                    const paymentIntentId = typeof session.payment_intent === 'string'
                        ? session.payment_intent
                        : session.payment_intent?.id ?? null;
                    await db.run(
                        `UPDATE payments
                         SET status = ?, stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id), updated_at = ?
                         WHERE id = ? AND status = 'pending'`,
                        [nextStatus, paymentIntentId, new Date().toISOString(), payment.id]
                    );
                }
            }

            await db.run(
                'INSERT INTO stripe_events (event_id, event_type, processed_at) VALUES (?, ?, ?)',
                [eventId, eventType, new Date().toISOString()]
            );
            await db.exec('COMMIT');
            return { duplicate: false };
        } catch (error) {
            await db.exec('ROLLBACK');
            throw error;
        }
    }
}

export default new PaymentRepository();