import { UserModel, type UserRow } from "../models/User.js";
import bcrypt from 'bcryptjs';
import type { Request, Response } from "express";
import { frontendPath } from "../utils/pathHelper.js";
import jwt from 'jsonwebtoken';
import { MAX_PASSWORD_LENGTH, MAX_USERNAME_LENGTH, MIN_PASSWORD_LENGTH, MIN_USERNAME_LENGTH } from "../config/constants.js";

function dayToSecond(d: number) {
	return d * (24 * 60 * 60 * 1000)
}

function tokenToCookie(res: Response, token: string) {
	res.cookie("token", token, {
		maxAge: dayToSecond(1),
		// httpOnly: true, 
		// secure: true, 
	});
}

export function accessLogin(req: Request, res: Response) {
	if (req.authenticated) return res.redirect('/dashboard');
	res.sendFile(frontendPath('login.html'))
}

export function accessRegister(req: Request, res: Response) {
	if (req.authenticated) return res.redirect('/dashboard');
	res.sendFile(frontendPath('register.html'))
}

export async function handleLoginRequest(req: Request, res: Response) {
	const { username, password } = req.body;

	const errors: string[] = [];

	if (!username || typeof username !== 'string') {
		errors.push("Username is required.");
	}

	if (!password || typeof password !== 'string') {
		errors.push("Password is required.");
	}

	if (errors.length > 0) {
		return res.status(400).json({
			message: errors.join(" ")
		});
	}

	const fetchedUser = await UserModel.getByUsernameOrEmail(username)
	if (!fetchedUser) return res.status(401).json({message: "Incorrect username/email or password"});
	
	const isMatch = await bcrypt.compare(req.body.password, fetchedUser.password) 
	if (!isMatch) return res.status(401).json({message: "Incorrect username/email or password"});
	
	// below must be checked if theres secret key
	const token = jwt.sign({uid: fetchedUser.userId, role: fetchedUser.role, status: fetchedUser.status}, process.env.JWT_SECRET_KEY!, { expiresIn: "1d" });
	tokenToCookie(res, token);

	res.redirect('/dashboard');
}

export async function handleRegisterRequest(req: Request, res: Response) {
	const { username, email, password } = req.body;
	const errors: string[] = [];
	if (!username || typeof username !== 'string') {
		errors.push("Username is required.");
	} else {
		if (username.trim().length < MIN_USERNAME_LENGTH) {
			errors.push(`Username must be at least ${MIN_USERNAME_LENGTH} characters.`);
		}

		if (username.length > MAX_USERNAME_LENGTH) {
			errors.push(`Username must not exceed ${MAX_USERNAME_LENGTH} characters.`);
		}

		if (!/^[a-zA-Z0-9_]+$/.test(username)) {
			errors.push("Username can only contain letters, numbers, and underscores.");
		}
	}

	if (!email || typeof email !== 'string') {
		errors.push("Email is required.");
	} else {
    	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			errors.push("Invalid email address.");
		}

		if (email.length > 254) {
			errors.push("Email is too long.");
		}
	}

	if (!password || typeof password !== 'string') {
		errors.push("Password is required.");
	} else {
		if (password.length < MIN_PASSWORD_LENGTH) {
			errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
		}

		if (password.length > MAX_PASSWORD_LENGTH) {
			errors.push(`Password must not exceed ${MAX_PASSWORD_LENGTH} characters.`);
		}
	}

	if (errors.length > 0) {
		return res.status(400).json({
			message: errors.join(" ")
		});
	}

	const hashedPassword = await bcrypt.hash(req.body.password, 10)
	
	const insertToDb = await UserModel.create(username, email, hashedPassword);
	if (!insertToDb) return res.status(409).json({message: "Username or email already exists."}); // name or email already exists

	const fetchedUser: UserRow | undefined = await UserModel.getByUsernameOrEmail(username);
	if (!fetchedUser) {return res.status(409).json({message: "Failed to register in database. Please contact the developer."})};
	
	const token = jwt.sign({uid: fetchedUser.userId, role: fetchedUser.role, status: fetchedUser.status}, process.env.JWT_SECRET_KEY!, { expiresIn: "1d" });
	tokenToCookie(res, token);

	res.status(200).redirect('/login');
}