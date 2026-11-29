import { UserModel, type UserRow } from "../models/User.js";
import bcrypt from 'bcrypt';
import type { Request, Response } from "express";
import { frontendPath } from "../utils/pathHelper.js";
import jwt from 'jsonwebtoken';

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
	if (req.authenticated) return res.redirect('/main');
	res.sendFile(frontendPath('login.html'))

}

export function accessRegister(req: Request, res: Response) {
	if (req.authenticated) return res.redirect('/main');
	res.sendFile(frontendPath('register.html'))
}

export async function handleLoginRequest(req: Request, res: Response) {
	const usernameEmail = req.body["username-email"]
	const fetchedUser = await UserModel.getByUsernameOrEmail(usernameEmail)
	if (!fetchedUser) return res.status(400).send({message: "Incorrect username/email or password"});
	
	const isMatch = await bcrypt.compare(req.body.password, fetchedUser.password) 
	if (!isMatch) return res.status(400).send({message: "Incorrect username/email or password"});

	// below must be checked if theres secret key
	const token = jwt.sign({uid: fetchedUser.user_id, role: fetchedUser.role}, process.env.JWT_SECRET_KEY!, { expiresIn: "1d" });
	tokenToCookie(res, token);

	res.redirect('/main');
}

export async function handleRegisterRequest(req: Request, res: Response) {
	const username = req.body.username;
	const email = req.body.email;
	const hashedPassword = await bcrypt.hash(req.body.password, 10)
	
	const insertToDb = await UserModel.create(username, email, hashedPassword);
	if (!insertToDb) return res.status(400).send({message: "Username or email already exists."}); // name or email already exists

	const fetchedUser: UserRow | undefined = await UserModel.getByUsernameOrEmail(username);
	if (!fetchedUser) {return res.status(500).send({message: "Failed to register in database. Please contact the developer."})};
	
	// below must be checked if theres secret key
	const token = jwt.sign({uid: fetchedUser.user_id, role: fetchedUser.role}, process.env.JWT_SECRET_KEY!, { expiresIn: "1d" });
	tokenToCookie(res, token);

	res.redirect('/main');
}