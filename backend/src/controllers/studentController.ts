import type { Request, Response } from "express";
import { StudentModel, type Student } from "../models/Student.js";
import { EventRegistrationModel } from "../models/EventRegistration.js";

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
	const studentNumber = req.numericParams!.studentNumber!
	const result = await StudentModel.update(studentNumber, req.body);
	if (result === 'duplicate') {
		res.status(409).json({message: "Student number conflict."})
	} else if (result === 'not_found') {
		res.status(404).json({message: "not found"})
	} else if (result === 'updated') {
		res.status(200).json({message: "success"})
	}
}

export async function deleteStudent(req: Request, res: Response) {
	const studentNumber = req.numericParams!.studentNumber!
	const studentEntryDeleted = await StudentModel.delete(studentNumber)
	if (studentEntryDeleted) {
		res.status(200).json({message: "success"})
	} else {
		res.status(409).json({message: "No students deleted"})
	}
}

export async function batchCreateStudents(req: Request, res: Response) {
	const studentArr = req.body.map((student: Student) => [
		student.studentNumber,
		student.firstName.toUpperCase(),
		student.middleName?.trim().toUpperCase() || null,
		student.surname.toUpperCase(),
		student.email?.trim().toLowerCase() || null,
		student.yearLevel,
		student.section,
	]);

	const result = await StudentModel.batchCreate(studentArr);
	res.status(200).json({message: "success", data: result});
}

export async function batchDeleteStudents(req: Request, res: Response) {
	const { ids } = req.body
	if (!Array.isArray(ids) || ids.length === 0) {
		return res.status(400).json({ message: "ids must be a non-empty array" });
	}

	const result = await StudentModel.batchDelete(ids)
	if (result.ok) {
		res.status(200).json({message: `Deleted ${result.affectedRows} students in masterlist.`});
	} else {
		res.status(500).json({message: result.errMessage});
	}
}