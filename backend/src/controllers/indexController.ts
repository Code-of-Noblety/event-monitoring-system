import { type Request, type Response } from "express"
import { frontendPath } from "../utils/pathHelper.js";

export function accessMainPage(req: Request, res: Response) {
	if (!req.authenticated) return res.redirect('/login');
	res.sendFile(frontendPath("main.html"));
}

export function logout(req: Request, res: Response) {
	res.clearCookie('token');
	res.redirect('/login');
}