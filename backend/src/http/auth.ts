import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const SESSION_COOKIE = "sesion";
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionPayload {
    sub: string;
}

// Se lee en cada llamada (no al importar): dotenv.config() corre al importar config/database.
export function getJwtSecret(): string | null {
    const secret = process.env.JWT_SECRET;
    return secret && secret.length > 0 ? secret : null;
}

export function readSession(req: Request): SessionPayload | null {
    const secret = getJwtSecret();
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    if (!secret || typeof token !== "string") return null;
    try {
        const payload = jwt.verify(token, secret);
        if (typeof payload === "string" || typeof payload.sub !== "string") return null;
        return { sub: payload.sub };
    } catch {
        // Firma invalida, token vencido o mal formado: es lo mismo que no tener sesion.
        return null;
    }
}

// Sin JWT_SECRET no hay sesion valida posible: todo lo protegido responde 401.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
    if (!readSession(req)) {
        return res.status(401).json({ status: "error", message: "Se requiere iniciar sesion." });
    }
    next();
}
