import { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export const EventAttendeeModel = {
	async create(
        eventId: number,
        studentNumber: number
    ): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT IGNORE INTO event_attendees VALUES
             (?, ?)`,
            [eventId, studentNumber]
        );
        
        return result.affectedRows !== 0;
	},
}