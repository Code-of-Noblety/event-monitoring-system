import type { Request, Response } from "express";
import { StudentModel } from "../models/Student.js";
import { Event } from "../models/Event.js";
import { generateQRCode, generateHmacToken } from "../services/qrService.js";
import { QRToken } from "../models/QRToken.js";
import { EventAttendeeModel } from "../models/EventAttendee.js";

interface StudentEntry {
	studentNumber: number
	firstName: string
	middleName: string
	surname: string
	email: string
	eventName: string
}

export async function processQRCode(req: Request, res: Response) {
	if (!req.authenticated) return res.status(400).json({ message: "Unauthorized access" });
	const token = req.body.qrData;

	if (!token || typeof token !== "string") return res.status(400).json({ message: "Invalid token" });

  	const qrEntry = await QRToken.get(token);
	if (!qrEntry) return res.status(400).json({ message: "Invalid token" });

	const attendance = EventAttendeeModel.create(qrEntry.eventId, qrEntry.studentNumber);
	if (!attendance) return res.status(400).json({ message: "FAILED TO CREATE ATTENDANCE ENTRY."});

  	res.json({ message: "Attendance success" });
}

export async function handleStudentRegistration(req: Request, res: Response) {
	const b = req.body;
	const d: StudentEntry = {
		studentNumber: b["student-number"],
		surname: b["lname"].toUpperCase(),
		firstName: b["fname"].toUpperCase(),
		middleName: b["mname"].toUpperCase(),
		email: b["email"].toUpperCase(),
		eventName: b["event"]
	};

	// VALIDATION
	const student = await StudentModel.get(d.studentNumber, d.firstName, d.middleName, d.surname, d.email);
	if (!student) return res.status(400).json({message: "Invalid participant data. Hint: Make sure there is no typo and using the organization's email."});

	const event = await Event.getByName(d.eventName);
	if (!event || event.name != d.eventName) return res.status(400).json({message: "Invalid event name"});

	// QR CODE
	const JSONdata = JSON.stringify(d);
	const dataToken = generateHmacToken(JSONdata);
	const qrCode = await generateQRCode(dataToken);

	// REGISTER TO DATABASE
	await QRToken.create(dataToken, event.event_id, student.studentNumber);

	res.setHeader('Content-Type', 'image/png');
	return res.status(200).send(qrCode);
}