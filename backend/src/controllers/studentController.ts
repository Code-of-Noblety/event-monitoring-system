import type { Request, Response } from "express";
import { StudentModel } from "../models/Student.js";

export async function getStudents(req: Request, res: Response) {
	const students = await StudentModel.getAll();
	res.status(200).json(students)
}