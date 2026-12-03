import {z} from 'zod';

const createPaymentSchema = z.object({
    amount : z.coerce
    .number()
    .int()
    .finite()
    .positive()
    .min(1, "O valor é Obrigatório"),
    currency : z.literal("BRL", "A moeda deve ser BRL"),

    description : z.string()
    .min(3, "A descrição é Obrigatória")
    .max(255, "A descrição deve ter no máximo 255 caracteres"),

    method: z.enum(["pix"])
});

const paymentIdSchema = z.object({
    id: z.string().min(1, "O ID é Obrigatório")
});

const paymentFilterSchema = z.object({
    status: z.enum(["pending", "approved", "declined", "failed"]).optional(),
    
    page: z.coerce.number().int().positive().default(1).optional(),

    limit: z.coerce.number().int().positive().max(100).default(10).optional()
});

export {createPaymentSchema, paymentIdSchema, paymentFilterSchema};
