import { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export interface QRRow extends RowDataPacket {
    token: string,
    eventId: number,
    studentNumber: number,
    eventName?: string
}

export const QRToken = {
	async create(
        token: string,
        eventName: number,
        studentNumber: number
    ): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT IGNORE INTO qr_tokens VALUES
             (?, ?, ?)`,
            [token, eventName, studentNumber]
        );
        
        return result.affectedRows !== 0;
	},
    
    async get(token: string, getEventName: boolean): Promise<QRRow | undefined> {
        let result
        if (getEventName) {
            [result] = await pool.execute<QRRow[]>(
                `SELECT q.token, q.event_id AS eventId, q.student_number AS studentNumber, e.name as eventName
                FROM qr_tokens AS q
                JOIN events AS e
                    ON q.event_id = e.event_id
                WHERE token = ?`,
                [token]
            )
        } else {            
            [result] = await pool.execute<QRRow[]>(
                `SELECT token, event_id as eventId, student_number as studentNumber FROM qr_tokens WHERE token = ?`,
                [token]
            )
        }
        return result[0]
    },
}