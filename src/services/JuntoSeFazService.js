import env from "../config/env.js";

class JuntoSeFazService {
    constructor() {
        this.baseUrl = env.JUNTOS_SE_FAZ_BASE_URL;
        this.token = env.JUNTOS_SE_FAZ_TOKEN;
    }

    async createPayment(paymentData) {
        const url = `${this.baseUrl}/payments`;
        const headers = {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };

        const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(paymentData) });
        if (!response.ok) {
            return {error: `Erro ao criar pagamento: ${response.statusText}`};
        }
        const data = await response.json();
        return data;
    }

    async approvePayment(paymentId) {
        const url = `${this.baseUrl}/payments/${paymentId}/approve`;
        const headers = {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
        const response = await fetch(url, { method: 'POST', headers });
        if (!response.ok) {
            return {error: `Erro ao aprovar pagamento: ${response.statusText}`};
        }   
        const data = await response.json();
        return data;
    }

    async cancelPayment(paymentId) {
        const url = `${this.baseUrl}/payments/${paymentId}/cancel`;
        const headers = {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
        const response = await fetch(url, { method: 'POST', headers });
        if (!response.ok) {
            return {error: `Erro ao cancelar pagamento: ${response.statusText}`};
        }
        const data = await response.json();
        return data;
    }

    async declinePayment(paymentId) {
        const url = `${this.baseUrl}/payments/${paymentId}/decline`;
        const headers = {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
        const response = await fetch(url, { method: 'POST', headers });
        if (!response.ok) {
            return {error: `Erro ao recusar pagamento: ${response.statusText}`};
        }
        const data = await response.json();
        return data;
    }
} export default new JuntoSeFazService();