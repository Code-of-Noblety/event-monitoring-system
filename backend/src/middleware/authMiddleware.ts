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