declare global {
	namespace Express {
		interface Request {
			userToken?: string | JwtPayload
			authenticated?: boolean
			numericParams?: Record<string, number>
		}
	}
}

export {};