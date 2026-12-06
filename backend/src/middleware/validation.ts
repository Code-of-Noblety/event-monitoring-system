import type { NextFunction, Request, Response } from "express";

export function validateIdInteger(req: Request, res: Response, next: NextFunction) {
	req.numericParams = {}

	for (const [key, value] of Object.entries(req.params)) {
		if (typeof value !== "string") return res.status(400).json("value not a string")
		const cleaned = value.trim();
		if (!/^\d+$/.test(cleaned)) return res.status(400).json("malformed string integer");

		req.numericParams[key] = Number(cleaned)
	}

	return next();
}