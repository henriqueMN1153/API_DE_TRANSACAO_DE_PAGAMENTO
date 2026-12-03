import jwt from "jsonwebtoken";
import env from "../config/env.js";

export default function authMiddleware(req, res, next){
    const header = req.headers.authorization;

    if(!header){
        return res.status(401).json({
            error:"Token não enviado"
        });
    }

    const [scheme, token] = header.split(" ");


    if(scheme.toLowerCase() !== "bearer" || !token){
        return res.status(401).json({
            error: "Formato de token inválido"
        });
    }

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (error) {
        return res.status(401).json({
            error: "Token inválido"
        });
    }

}