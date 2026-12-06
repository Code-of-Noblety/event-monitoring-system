import { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export interface EventRegistrationRow extends RowDataPacket {
    token: string,
    eventId: number,
    studentNumber: number,
    eventName?: string
}

export interface EventAttendance {
    studentNumber: number,
    firstName: string,
    middleName: string,
    surname: string,
    yearLevel: number,
    section: number,
    attendanceDate: Date
}

export interface RegistrationCount {
    eventName: string,
    count: number
}

export interface EventAttendanceRow extends EventAttendance, RowDataPacket {}
export interface RegistrationCountRow extends RegistrationCount, RowDataPacket {}


export const EventRegistrationModel = {
	async create(
        token: string,
        eventName: number,
        studentNumber: number
    ): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT IGNORE INTO student_registrations VALUES
             (?, ?, ?, ?)`,
            [token, eventName, studentNumber, null]
        );
        
        return result.affectedRows !== 0;
	},

    async getWithToken(token: string): Promise<EventRegistrationRow | undefined> {
        const [result] = await pool.execute<EventRegistrationRow[]>(
            `SELECT q.token, q.event_id AS eventId, q.student_number AS studentNumber, e.name as eventName
            FROM student_registrations AS q
            JOIN events AS e
                ON q.event_id = e.event_id
            WHERE token = ?`,
            [token]
        )

        return result[0]
    },

    async markAttendance(eventId: number, studentNumber: number): Promise<'success' | 'invalid' | 'duplicate'> {
        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT attendance_date
            FROM student_registrations
            WHERE event_id = ? AND student_number = ?`,
            [eventId, studentNumber]
        );

        if (rows.length === 0) return 'invalid';
        if (rows[0]?.attendance_date !== null) return 'duplicate';

        await pool.execute<ResultSetHeader>(
            `UPDATE student_registrations SET attendance_date = IFNULL(attendance_date, UTC_TIMESTAMP()) WHERE event_id = ? AND student_number = ?`,
            [eventId, studentNumber]
        )

        return 'success';
    },

    async unmarkAttendance(eventId: number, studentNumber: number): Promise<'success' | 'invalid' | 'duplicate'> {
        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT attendance_date
            FROM student_registrations
            WHERE event_id = ? AND student_number = ?`,
            [eventId, studentNumber]
        );

        if (rows.length === 0) return 'invalid';
        if (rows[0]?.attendance_date === null) return 'duplicate';

        await pool.execute<ResultSetHeader>(
            `UPDATE student_registrations SET attendance_date = NULL WHERE event_id = ? AND student_number = ?`,
            [eventId, studentNumber]
        )

        return 'success';
    },

    async getRegistrationData(eventId: number): Promise<EventAttendance[]> {
        const [result] = await pool.execute<EventAttendanceRow[]>(
            `SELECT
                student_registrations.student_number as studentNumber,
                UPPER(students.first_name) AS firstName,
                UPPER(students.middle_name) AS middleName,
				UPPER(students.surname) AS surname,
                UPPER(students.year_level) AS yearLevel,
                UPPER(students.section) as section,
                student_registrations.attendance_date as attendanceDate
            FROM student_registrations
            LEFT JOIN students
                ON student_registrations.student_number = students.student_number
            WHERE student_registrations.event_id = ?`,
            [eventId]
        )

        return result;
    },

    async delete(eventId: number, studentNumber: number): Promise<Boolean>{
        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE student_registrations SET attendance_date = NULL WHERE event_id = ? AND student_number = ?`,
            [eventId, studentNumber]
        )

        return result.affectedRows === 1;
    },

    async getRegistrationCounts(): Promise<RegistrationCount[]>{
        const [result] = await pool.execute<RegistrationCountRow[]>(
            `SELECT
                e.name as eventName,
                COUNT(r.event_id) AS count
            FROM events e
            LEFT JOIN student_registrations r
                ON r.event_id = e.event_id
            GROUP BY e.event_id;`
        )

        return result;
    },

    async getAttendedStudents(eventId: number, limit: number): Promise<EventAttendance[]>{
        let params = [eventId]
        let sql = `SELECT
            student_registrations.student_number as studentNumber,
            UPPER(students.first_name) AS firstName,
            UPPER(students.middle_name) AS middleName,
            UPPER(students.surname) AS surname,
            UPPER(students.year_level) AS yearLevel,
            UPPER(students.section) as section,
            student_registrations.attendance_date as attendanceDate
        FROM student_registrations
        LEFT JOIN students
            ON student_registrations.student_number = students.student_number
        WHERE student_registrations.event_id = ? AND student_registrations.attendance_date IS NOT NULL`

        if (limit !== undefined && limit !== null && limit > -1) {
            sql += ' LIMIT ?';
            params.push(Number(limit));
        }
        
        const [result] = await pool.execute<EventAttendanceRow[]>(sql, params);
        return result;
    }
}