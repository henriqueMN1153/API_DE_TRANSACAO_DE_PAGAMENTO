import { z } from "zod";

const PaymentSchema = z.object({
    amount: z.coerce.number()
        .int("O valor deve ser informado em centavos inteiros")
        .min(50, "O valor mínimo para PIX é 50 centavos"),
    description: z.string().trim().max(255, "A descrição deve ter no máximo 255 caracteres").optional(),
});

const PaymentIdSchema = z.object({
    id: z.coerce.number().int().positive("O ID do pagamento deve ser positivo"),
});

export { PaymentSchema, PaymentIdSchema };