import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";

export interface Student {
	studentNumber: number
	firstName: string
	middleName: string | null
	surname: string
	email: string
	yearLevel: number
	section: number
}

export interface StudentRow extends Student, RowDataPacket {}

export const StudentModel = {
	async create(student: Student): Promise<'created' | 'duplicate'> {
		try {
			await pool.execute<ResultSetHeader>(
				`INSERT INTO students
					(student_number, first_name, middle_name, surname, email, year_level, section)
				VALUES (?, ?, ?, ?, ?, ?, ?)`,
				[
					student.studentNumber,
					student.firstName.toUpperCase(),
					student.middleName?.trim().toUpperCase() || null,
					student.surname.toUpperCase(),
					student.email.toLowerCase(),
					student.yearLevel,
					student.section,
				]
			)
			return 'created'
		} catch (err: any) {
			if (err.code === 'ER_DUP_ENTRY') return 'duplicate'
			throw err
		}
	},

	async update(
		studentNumber: number,
		data: Partial<Student>
	): Promise<'updated' | 'not_found' | 'duplicate'> {
		try {
			const [result] = await pool.execute<ResultSetHeader>(
				`UPDATE students SET
					student_number = COALESCE(?, student_number),
					first_name = COALESCE(?, first_name),
					middle_name = COALESCE(?, middle_name),
					surname = COALESCE(?, surname),
					email = COALESCE(?, email),
					year_level = COALESCE(?, year_level),
					section = COALESCE(?, section)
				WHERE student_number = ?`,
				[
					data.studentNumber ?? null,
					data.firstName?.toUpperCase() ?? null,
					data.middleName?.toUpperCase() ?? null,
					data.surname?.toUpperCase() ?? null,
					data.email?.toLowerCase() ?? null,
					data.yearLevel ?? null,
					data.section ?? null,
					studentNumber,
				]
			)
			return result.affectedRows > 0 ? 'updated' : 'not_found'
		} catch (err: any) {
			if (err.code === 'ER_DUP_ENTRY') return 'duplicate'
			throw err
		}
	},

	async delete(studentNumber: number): Promise<boolean> {
		const [result] = await pool.execute<ResultSetHeader>(
			`DELETE FROM students WHERE student_number = ?`,
			[studentNumber]
		)
		return result.affectedRows > 0
	},

	async get(studentNumber: number, email: string): Promise<Student | undefined> {
		const [result] = await pool.execute<StudentRow[]>(
			`SELECT 
				UPPER(student_number) AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname) AS surname,
				LOWER(email) AS email,
				year_level AS yearLevel,
				section
			FROM students
			WHERE 
				UPPER(student_number) = ? AND
				LOWER(email) = ?`,
			[studentNumber, email]);
		return result[0];
	},

	async getAll(): Promise<Student[]> {
		const [result] = await pool.execute<StudentRow[]>(
			`SELECT 
				UPPER(student_number) AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname) AS surname,
				year_level as yearLevel,
				section,
				LOWER(email) AS email
			FROM students`
		)
		return result;
	}
} 
