import type { Request, Response } from "express";
import { ParticipantModel, type ParticipantRow } from "../models/Participant.js";
import { Event } from "../models/Event.js";

interface ParticipantEntry {
	studentNumber: number
	firstName: string
	middleName: string
	surname: string
	email: string
	eventName: string
}

export function processQRCode(req: Request, res: Response) {
	 
}

export async function handleParticipantRegistration(req: Request, res: Response) {
	const b = req.body;
	const d: ParticipantEntry = {
		studentNumber: b["student-number"].toUpperCase(),
		surname: b["lname"].toUpperCase(),
		firstName: b["fname"].toUpperCase(),
		middleName: b["mname"].toUpperCase(),
		email: b["email"].toUpperCase(),
		eventName: b["event"].toUpperCase()
	}

	// VALIDATION
	const student = await ParticipantModel.get(d.studentNumber, d.surname, d.firstName, d.middleName, d.email);
	if (!student) return res.status(400).send({message: "Invalid participant data. Hint: Make sure there is no typo and using the organization's email."});

	// const event = await Event.getByName(d.eventName);


	// // QR CODE
	// const JSONdata = JSON.stringify(data);
}