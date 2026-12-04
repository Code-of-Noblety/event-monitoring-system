import type { Request, Response } from "express";
import { StudentModel } from "../models/Student.js";

export async function getStudents(req: Request, res: Response) {
	const students = await StudentModel.getAll();
	res.status(200).json(students)
}

export async function createStudent(req: Request, res: Response) {
	const result = await StudentModel.create(req.body);
	if (result === 'duplicate') {
		res.status(409).json({message: "Duplicate entry. Student number conflict"})
	} else if (result === 'created') {
		res.status(200).json({message: "success"})
	}
}

export async function updateStudent(req: Request, res: Response) {
	let studentNumber = req.params.studentNumber
    if (typeof studentNumber !== "string") return res.status(400).json("No event id provided")
    const trimmed = studentNumber.trim();
    if (!/^\d+$/.test(trimmed)) return res.status(400).json("malformed string integer");
    const trimmedstudentNumber = Number(trimmed)

	const result = await StudentModel.update(trimmedstudentNumber, req.body);
	if (result === 'duplicate') {
		res.status(409).json({message: "Student number conflict."})
	} else if (result === 'not_found') {
		res.status(404).json({message: "not found"})
	} else if (result === 'updated') {
		res.status(200).json({message: "success"})
	}
}

export async function deleteStudent(req: Request, res: Response) {
	let studentNumber = req.params.studentNumber
    if (typeof studentNumber !== "string") return res.status(400).json("No event id provided")
    const trimmed = studentNumber.trim();
    if (!/^\d+$/.test(trimmed)) return res.status(400).json("malformed string integer");
    const trimmedstudentNumber = Number(trimmed)

	const studentEntryDeleted = await StudentModel.delete(trimmedstudentNumber)
	if (studentEntryDeleted) {
		res.status(200).json({message: "success"})
	} else {
		res.status(409).json({message: "No students deleted"})
	}
}