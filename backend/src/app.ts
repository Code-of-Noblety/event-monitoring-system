import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';

// routes
import { frontendPath, testPath } from './utils/pathHelper.js';
import webRouter from './routes/web.js';
import apiRouter from './routes/api.js';

const app = express();

// Middleware configurations
app.use(express.json());
// app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve public files (CSS, images, JavaScript)
app.use(express.static(frontendPath()));
app.use(express.static(testPath()))

// routing
app.use('/', webRouter);
app.use('/api', apiRouter);
app.get('/*abc', (req: Request, res: Response) => res.status(404).sendFile(frontendPath('404.html')))

// Start server
const port = process.env.PORT ?? 3000
app.listen(port as number, '0.0.0.0', () => {
    console.log(`App listening at http://localhost:${port}`);
});
