import { createPool } from 'mysql2/promise';
import 'dotenv/config';

export const pool = createPool({
    host: 'localhost',
    user: process.env.DB_USER ?? 'event_user',
    password: process.env.DB_PASSWORD ?? '',
    database: 'event_attendance_system',
    timezone: "Z",
});