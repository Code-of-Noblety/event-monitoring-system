import type { RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";

export interface ParticipantRow extends RowDataPacket {
	studentNumber: number
	firstName: string
	middleName: string
	surname: string
	email: string
}

export const ParticipantModel = {
	async get(studentNumber: number, firstName: string, middleName: string, surname: string, email: string): Promise<ParticipantRow | undefined> {
		const [result] = await pool.execute<ParticipantRow[]>(
			`SELECT 
				UPPER(student_number) AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname),
				UPPER(email)
			FROM participants
			WHERE 
				studentNumber = ? AND
				firstName = ? AND
				middleName = ? AND
				surname = ? AND
				email = ?`,
			[studentNumber, firstName, middleName, surname, email]);
		return result[0];
	}
} 
