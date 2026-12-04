import type { RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";

export interface StudentRow extends RowDataPacket {
	studentNumber: number
	firstName: string
	middleName: string
	surname: string
	email: string
	year_level: number,
	section: number
}

export const StudentModel = {
	async get(studentNumber: number, firstName: string, middleName: string, surname: string, email: string): Promise<StudentRow | undefined> {
		const [result] = await pool.execute<StudentRow[]>(
			`SELECT 
				UPPER(student_number) AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname) AS surname,
				LOWER(email) AS email
				year_level,
				section
			FROM students
			WHERE 
				UPPER(student_number) = ? AND
				UPPER(first_name) = ? AND
				UPPER(middle_name) = ? AND
				UPPER(surname) = ? AND
				LOWER(email) = ?`,
			[studentNumber, firstName, middleName, surname, email]);
		return result[0];
	},

	async getAll(): Promise<StudentRow[]> {
		const [result] = await pool.execute<StudentRow[]>(
			`SELECT 
				UPPER(student_number) AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname) AS surname,
				year_level,
				section,
				LOWER(email) AS email
			FROM students`
		)
		return result;
	}
} 
