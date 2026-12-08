import { type Request, type Response } from "express"
import { frontendPath } from "../utils/pathHelper.js";

export function accessMainPage(req: Request, res: Response) {
	res.sendFile(frontendPath("dashboard.html"));
}

export function logout(req: Request, res: Response) {
	res.clearCookie('token');
	res.redirect('/login');
}