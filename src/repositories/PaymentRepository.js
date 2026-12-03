import db from "../database/connection.js";

class PaymentRepository {
    async findAll(pageData) {
        if(pageData && pageData.page && pageData.limit){
            const offset = (pageData.page - 1) * pageData.limit;
            if(pageData.status){
                const payments = await db.all('SELECT * FROM payments WHERE status = ? LIMIT ? OFFSET ?', [pageData.status, pageData.limit, offset]);
                return payments;
            }
            const payments = await db.all('SELECT * FROM payments LIMIT ? OFFSET ?', [pageData.limit, offset]);
            return payments;
        } else {
            const payments = await db.all('SELECT * FROM payments');
            return payments;
        }
    }

    async findById(id) {
        const payment = await db.get('SELECT * FROM payments WHERE id = ?', [id]);
        return payment || null;
    }

    async createPayment(paymentData) {
        const {reference, external_id, amount, currency, description, status, method } = paymentData;
        const createdAt = new Date().toISOString();
        const updatedAt = createdAt;

        const result = await db.run('INSERT INTO payments (reference, external_id, amount, currency, description, status, method, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [reference, external_id, amount, currency, description, status, method, createdAt, updatedAt]);
        return this.findById(result.lastID);
    }

    async findByReference(reference) {
        const payment = await db.get('SELECT * FROM payments WHERE reference = ?', [reference]);
        return payment || null;
    }

    async updatePaymentStatus(id, status) {
        const updatedAt = new Date().toISOString();
        const result = await db.run('UPDATE payments SET status = ?, updated_at = ? WHERE id = ?', [status, updatedAt, id]);
        return this.findById(id);
    }
}

export default new PaymentRepository();