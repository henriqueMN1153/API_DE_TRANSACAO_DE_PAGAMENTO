import UsuarioSchema from "../schemas/UsuarioSchema.js";

export default function usuarioValidationMiddleware(req, res, next) {
    const result = UsuarioSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
    }

    req.body = result.data;
    return next();
}