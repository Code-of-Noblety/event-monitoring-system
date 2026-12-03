import { type Request, type Response, type NextFunction } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import 'dotenv/config';

export function auth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.token;
    if (!token) return next();
    try {
        req.userToken = jwt.verify(token, process.env.JWT_SECRET_KEY as string);
    } catch(err) {
        res.clearCookie('token')
        return next();
    }

	req.authenticated = true;
    return next()
}

export function webAuth(req: Request, res: Response, next: NextFunction) {
    if (!req.authenticated) return res.status(401).redirect('/login');
    return next();
}

export function apiAuth(req: Request, res: Response, next: NextFunction) {
    if (!req.authenticated) return res.status(401).json({message: "Unauthorized."});
    return next();
}

export function apiAdminAuth(req: Request, res: Response, next: NextFunction) {
    if (req.userToken.role !== 'admin') return res.status(403).json({message: "Please request for admin role for this request"});
    return next();
}