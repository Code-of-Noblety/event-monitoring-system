import { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export interface QRRow extends RowDataPacket {
    token: string,
    eventId: number,
    studentNumber: number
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
    
    async get(token: string): Promise<QRRow | undefined> {
        const [result] = await pool.execute<QRRow[]>(
            `SELECT * FROM qr_tokens WHERE token = ?`,
            [token]
        )
        return result[0]
    },
}