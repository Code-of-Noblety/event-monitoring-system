import type { Request, Response } from "express";
import { StudentModel } from "../models/Student.js";
import { Event } from "../models/Event.js";
import { generateQRCode, generateHmacToken } from "../services/qrService.js";
import { EventRegistrationModel } from "../models/EventRegistration.js";

interface StudentRegistrationEntry {
	studentNumber: number
	eventId: number
}

export async function handleStudentRegistration(req: Request, res: Response) {
	const b: StudentRegistrationEntry = req.body;
	// VALIDATION
	const student = await StudentModel.get(b.studentNumber);
	if (!student) return res.status(400).json({message: "Invalid student number. Contact the administrators if this is your student number."});

	const event = await Event.getById(b.eventId);
	if (event === undefined) return res.status(400).json({message: "Invalid event name"});

	const now = new Date();
	const eventEndDate = new Date(event.endDate)
	if (now > eventEndDate) return res.status(400).json({message: "Event already ended."});


	// QR CODE
	const JSONdata = JSON.stringify(b);
	const dataToken = generateHmacToken(JSONdata);
	const qrCode = await generateQRCode(dataToken);

	// REGISTER TO DATABASE
	await EventRegistrationModel.create(dataToken, event.eventId, student.studentNumber);

	res.setHeader('Content-Type', 'image/png');
	return res.status(200).send(qrCode);
}

export async function getEventRegistrations(req: Request, res: Response) {
	const eventRegistrations = await EventRegistrationModel.getRegistrationData(req.numericParams!.eventId!);
	
	res.status(200).json(eventRegistrations);
}

export async function markAttendanceQR(req: Request, res: Response) {
	const eventId = req.numericParams!.eventId!;
	const token = req.body.qrCodeText;

	if (!token || typeof token !== "string") return res.status(400).json({ message: "Invalid QR code." });
  	const qrEntry = await EventRegistrationModel.getWithToken(token);

	if (!qrEntry) return res.status(400).json({ message: "Invalid QR code." });
	if (qrEntry.eventId !== eventId) return res.status(400).json({ message: `Events mismatched. The QR is assigned to the event ${qrEntry.eventName}.` })

	const checkAttendance = await EventRegistrationModel.markAttendance(qrEntry.eventId, qrEntry.studentNumber);
	// if (checkAttendance === "invalid") return res.status(400).json({ message: "Student not registered yet."}); Unreachable part of code
	if (checkAttendance === "duplicate") return res.status(400).json({ message: "Attendance already checked."});

	const studentInfo = await StudentModel.get(qrEntry.studentNumber);
	res.status(200).json({message: `Student Name: ${studentInfo?.surname}, ${studentInfo?.firstName} ${studentInfo?.middleName}`})
}

export async function markAttendance(req: Request, res: Response) {
	const studentNumber = req.numericParams!.studentNumber!;
	const eventId = req.numericParams!.eventId!;
	const checkAttendance = await EventRegistrationModel.markAttendance(eventId, studentNumber);
	if (checkAttendance === "invalid") return res.status(400).json({ message: "Student not registered yet."});
	if (checkAttendance === "duplicate") return res.status(400).json({ message: "Attendance already checked."});
	res.status(200).json({message: "success"})
}

export async function unmarkAttendance(req: Request, res: Response) {
	const studentNumber = req.numericParams!.studentNumber!;
	const eventId = req.numericParams!.eventId!;
	const uncheckAttendance = await EventRegistrationModel.unmarkAttendance(eventId, studentNumber);
	if (uncheckAttendance === "invalid") return res.status(400).json({ message: "Student not registered yet."});
	if (uncheckAttendance === "duplicate") return res.status(400).json({ message: "Attendance already unchecked."});
	res.status(200).json({message: "success"})
}

export async function deleteRegistration(req: Request, res: Response) {
	const eventId = req.numericParams!.eventId!;
	const studentNumber = req.numericParams!.studentNumber!;
	const deleteAttendance = await EventRegistrationModel.delete(eventId, studentNumber);
	if (deleteAttendance) res.status(200).json({message: "success"});
	else res.status(404).json({message: "registration entry not found"});
}

export async function getRegistrationCounts(req: Request, res: Response) {
	const registrationCounts = await EventRegistrationModel.getRegistrationCounts()
	res.status(200).json(registrationCounts);
}

export async function getAttendedStudents(req: Request, res: Response) {
	const eventId = req.numericParams!.eventId!;
	const recentAttendance = await EventRegistrationModel.getAttendedStudents(eventId, 10);
	res.status(200).json(recentAttendance);
}