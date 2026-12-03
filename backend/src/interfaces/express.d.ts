declare global {
	namespace Express {
		interface Request {
			userToken?: string | JwtPayload
			authenticated?: boolean
		}
	}
}

export {};