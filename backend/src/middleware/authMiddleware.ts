import { type Request, type Response, type NextFunction } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import 'dotenv/config';
import { frontendPath } from "../utils/pathHelper.js";

export function auth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.token;
    if (!token) return next();
    try {
        req.userToken = jwt.verify(token, process.env.JWT_SECRET_KEY as string);
    } catch(err) {
        res.clearCookie('token')
        return next();
    }

    return next()
}

export function webAuth(req: Request, res: Response, next: NextFunction) {
    if (!req.userToken) return res.status(401).redirect('/login');
    if (req.userToken.status !== 'active') return res.status(401).sendFile(frontendPath("require-verification.html"))
    return next();
}

export function apiAuth(req: Request, res: Response, next: NextFunction) {
    if (!req.userToken || req.userToken.status !== 'active') return res.status(401).json({message: "Unauthorized."});

    return next();
}

export function apiAdminAuth(req: Request, res: Response, next: NextFunction) {
    if (req.userToken.role !== 'admin') return res.status(403).json({message: "Please request for admin role for this request"});
    return next();
}