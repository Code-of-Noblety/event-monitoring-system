import { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export interface EventRow extends RowDataPacket {
    eventId: number,
    name: string,
    description: string,
    startDate: string,
    endDate: string,
    venue: string,
    registrationCount?: number
}

export const Event = {
	async create(
        admin_id: number, 
        name: string, 
        description: string, 
        start_date: string, 
        end_date: string,
        venue: string
    ): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT IGNORE INTO events VALUES (DEFAULT, ?, ?, ?, ?, ?, ?)',
            [admin_id, name, description, new Date(start_date), new Date(end_date), venue]
        );
        
        return result.affectedRows !== 0;
	},

    async getAllWithRegistrationCount(): Promise<EventRow[]> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT
                e.event_id as eventId,
                name,
                description,
                start_date as startDate,
                end_date as endDate,
                venue,
                COUNT(sr.event_id) AS registrationCount
            FROM events e
            LEFT JOIN student_registrations as sr
                ON e.event_id = sr.event_id
            GROUP BY e.event_id;`
        )
        return result;
    },
    
    async getById(eventId: number): Promise<EventRow | undefined> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT event_id as eventId,
                event_id as eventId,
                name,
                description,
                start_date as startDate,
                end_date as endDate,
                venue
            FROM events WHERE event_id = ?`,
            [eventId]
        )
        return result[0]
    },

    async getByName(name: string): Promise<EventRow | undefined> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT event_id as eventId,
                name,
                description,
                start_date as startDate,
                end_date as endDate,
                venue 
            FROM events WHERE name = ?`,
            [name]
        )
        return result[0]
    },

    async getUpcomingEventNames(): Promise<EventRow[]> {
        const [result] = await pool.execute<EventRow[]>(
            `SELECT event_id as eventId, name FROM events WHERE start_date > UTC_TIMESTAMP() OR end_date < UTC_TIMESTAMP();`
        )
        return result;
    },

    async updateEvent(eventId: number, 
        name: string, 
        description: string, 
        start_date: string, 
        end_date: string,
        venue: string
    ): Promise<boolean>{
        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE events SET
            name = ?,
            description = ?,
            start_date = ?,
            end_date = ?,
            venue = ?
            WHERE event_id = ?`,
            [name, description, new Date(start_date), new Date(end_date), venue, eventId]
        )
        return result.affectedRows !== 0;
    },

    async deleteEvent(eventId: number): Promise<boolean>{
        const [result] = await pool.execute<ResultSetHeader>(
            `DELETE from events WHERE event_id = ?`,
            [eventId]
        )
        return result.affectedRows !== 0;
    },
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