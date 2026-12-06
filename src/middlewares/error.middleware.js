export default function errorMiddleware(error, req, res, next) {
    console.log(error);
    return res.status(error.statusCode || 500).json({
        error: error.message || "Erro interno do servidor",
    });
}