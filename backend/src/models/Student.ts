import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";

export interface Student {
	studentNumber: number
	firstName: string
	middleName: string | null
	surname: string
	email?: string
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
					student.email?.trim().toLowerCase() || null,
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

	async get(studentNumber: number): Promise<Student | undefined> {
		const [result] = await pool.execute<StudentRow[]>(
			`SELECT 
				student_number AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname) AS surname,
				year_level AS yearLevel,
				section
			FROM students
			WHERE 
				student_number = ?`,
			[studentNumber]);
		return result[0];
	},

	async getAll(): Promise<Student[]> {
		const [result] = await pool.execute<StudentRow[]>(
			`SELECT 
				student_number AS studentNumber,
				UPPER(first_name) AS firstName,
				UPPER(middle_name) AS middleName,
				UPPER(surname) AS surname,
				year_level as yearLevel,
				section,
				LOWER(email) AS email
			FROM students`
		)
		return result;
	},

	async batchCreate(studentArr: Student[]): Promise<{added: number, duplicates: number}>{
		if (studentArr.length === 0) return {added: 0, duplicates: 0}
		const [result] = await pool.query<ResultSetHeader>(
			`INSERT IGNORE INTO students VALUES ?`,
			[studentArr]
		)

		return {
			added: result.affectedRows,
			duplicates: studentArr.length - result.affectedRows
		}
	},

	async batchDelete(ids: number[]): Promise<{ok: boolean, affectedRows?: number, errMessage?: string} >{
		try {
			// one "?" per id: IN (?, ?, ?)
			const placeholders = ids.map(() => "?").join(", ");
			const sql = `DELETE FROM students WHERE student_number IN (${placeholders})`;

			const [result] = await pool.execute<ResultSetHeader>(sql, ids);

			return {ok: true, affectedRows: result.affectedRows}
		} catch (err: any) {
			return {ok: false, errMessage: err.message}
		}
	}
} 
