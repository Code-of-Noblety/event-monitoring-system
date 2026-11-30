import { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export interface EventRow extends RowDataPacket {
    event_id: number,
    admin_id: number,
    name: string,
    description: string,
    start_date: Date,
    end_date: Date,
}

export const Event = {
	async create(
        admin_id: number, 
        name: string, 
        description: string, 
        start_date: Date, 
        end_date: Date
    ): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT IGNORE INTO events VALUES (DEFAULT, ?, ?, ?, ?, ?)',
            [admin_id, name, description, start_date, end_date]
        );
        
        return result.affectedRows !== 0;
	},
    
    async getById(eventId: number): Promise<EventRow | undefined> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT * FROM events WHERE event_id = ?`,
            [eventId]
        )
        return result[0]
    },

    async getByName(name: string): Promise<EventRow | undefined> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT * FROM events WHERE name = ?`,
            [name]
        )
        return result[0]
    },

    async getIncomingEventNames(): Promise<string[]> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT name FROM events WHERE start_date > NOW();`
        )
        return result.map(r => r.name);
    }
}

// Fetch for both staff and admin
// export async function fetchAuthorizedEvent(pool: Pool, user_id: Number, eventId: Number) {
//     const [result] = await pool.execute(
//         `SELECT e.*
//         FROM events e
//         LEFT JOIN staffs s ON e.event_id = s.event_id 
//         WHERE e.event_id = ? AND (e.admin_id = ? OR s.user_id = ?)`,
//         [eventId, user_id, user_id]
//     )
//     return result[0]
// }