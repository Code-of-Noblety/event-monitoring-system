import { type ResultSetHeader, type Pool, type RowDataPacket } from "mysql2/promise";
import { pool } from "../config/database.js";

export interface UserRow extends RowDataPacket {
	userId: number,
	username: string,
	email: string,
	password: string,
	role: string,
	status: string
}

export const UserModel = {
	async create(username: string, email: string, password: string): Promise<boolean> {
		const [result] = await pool.execute<ResultSetHeader>(
			'INSERT IGNORE INTO users(username, email, password) VALUES (?,?,?)', 
			[username, email, password]
		);

		return result.affectedRows !== 0;
	},

	async getByUsernameOrEmail(s: string): Promise<UserRow | undefined> {
		const [result] = await pool.execute<UserRow[]>(
			`SELECT 
				user_id AS userId,
				username,
				email,
				password,
				role,
				status
			FROM users 
			WHERE username = ? OR email = ?`, 
			[s, s]);
    	return result[0];
	},
	
	async getById(id: number): Promise<UserRow | undefined> {
		const [result] = await pool.execute<UserRow[]>(
			`SELECT 
				user_id AS userId,
				username,
				email,
				password,
				role,
				status
			FROM users 
			WHERE user_id = ?`, 
			[id]);
    	return result[0];
	}
}
