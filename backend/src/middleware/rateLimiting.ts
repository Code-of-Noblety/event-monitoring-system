import { rateLimit } from 'express-rate-limit';

const errMsg = {
	error: "Too many requests",
	message: 'Too many attempts, please try again later.'
}

export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  message: errMsg,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

export const webLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: errMsg,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
	windowMs: 60 * 1000,
	limit: 70,
	message: errMsg,
	standardHeaders: 'draft-8',
	legacyHeaders: false,
})

export const strictLimiter = rateLimit({
	windowMs: 60 * 1000,
	limit: 3,
	message: errMsg,
	standardHeaders: 'draft-8',
	legacyHeaders: false,
})


