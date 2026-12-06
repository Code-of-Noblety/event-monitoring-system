import { type Request, type Response } from "express"
import { UserModel } from "../models/User.js"

export async function getUsername(req: Request, res: Response) {
	const userId = req.userToken.uid;
	const userInfo = await UserModel.getById(userId);

	if (userInfo === undefined) {
		return res.status(404).json({message: "Message not found"});
	}
	return res.status(200).json({message: "success", data: {username: userInfo.username}})
}