// .env 

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// load config(s)
import { initPool } from './config/database.js';
initPool()

import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';

// routes
import { frontendPath } from './utils/pathHelper.js';
import webRouter from './routes/web.js';
import apiRouter from './routes/api.js';

const app = express();

// Middleware configurations
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve public files (CSS, images, JavaScript)
app.use(express.static(frontendPath()));

// routing
app.use('/', webRouter);
app.use('/api', apiRouter);
app.get('/*abc', (req: Request, res: Response) => res.status(404).sendFile(frontendPath('404.html')))

export default app;