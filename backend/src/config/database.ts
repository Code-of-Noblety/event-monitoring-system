import { createPool } from 'mysql2/promise';
import 'dotenv/config';

export const pool = createPool({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'event_user',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_DATABASE ?? 'event_attendance_system',
    timezone: "Z",
});