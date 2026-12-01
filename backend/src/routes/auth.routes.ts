import { Router, Request, Response, CookieOptions } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getJwtSecret, readSession, SESSION_COOKIE, SESSION_DURATION_MS } from "../http/auth";
import { sendInternalError } from "../http/errors";

export const authRouter = Router();

const cookieOptions: CookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
};

// POST /auth/login  { username, password }
authRouter.post("/login", async (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== "string" || typeof password !== "string" || username === "" || password === "") {
        return res.status(400).json({ status: "error", message: "username y password son requeridos." });
    }

    const secret = getJwtSecret();
    const expectedUser = process.env.DASHBOARD_USER;
    const passwordHash = process.env.DASHBOARD_PASSWORD_HASH;
    if (!secret || !expectedUser || !passwordHash) {
        return sendInternalError(res, new Error("Faltan JWT_SECRET, DASHBOARD_USER o DASHBOARD_PASSWORD_HASH en el .env"));
    }

    try {
        // La clave se compara siempre, aunque el usuario no coincida: la respuesta no revela cual de los dos fallo.
        const passwordOk = await bcrypt.compare(password, passwordHash);
        if (!passwordOk || username !== expectedUser) {
            return res.status(401).json({ status: "error", message: "Usuario o contrasena incorrectos." });
        }

        const token = jwt.sign({ sub: expectedUser }, secret, { expiresIn: SESSION_DURATION_MS / 1000 });
        res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_DURATION_MS });
        res.json({ username: expectedUser });
    } catch (err) {
        sendInternalError(res, err);
    }
});

// POST /auth/logout
authRouter.post("/logout", (_req: Request, res: Response) => {
    res.clearCookie(SESSION_COOKIE, cookieOptions);
    res.json({ status: "ok" });
});

// GET /auth/me
authRouter.get("/me", (req: Request, res: Response) => {
    const session = readSession(req);
    if (!session) {
        return res.status(401).json({ status: "error", message: "No hay sesion activa." });
    }
    res.json({ username: session.sub });
});
