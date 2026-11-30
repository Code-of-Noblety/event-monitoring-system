import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';

// routes
import authRouter from './routes/authRoute.js';
import eventsRouter from './routes/eventsRoute.js'
import indexRouter from './routes/indexRoute.js';

import { frontendPath, testPath } from './utils/pathHelper.js';
import qrRouter from './routes/qrRouter.js';
import testRouter from './routes/testRoute.js';
// import qrRouter from './routes/qrRouter.js';

const app = express();

// Middleware configurations
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve public files (CSS, images, JavaScript)
app.use(express.static(frontendPath()));
app.use(express.static(testPath()))

// routing
app.use('/', indexRouter)
app.use('/', authRouter)
app.use('/events', eventsRouter)
app.use('/test', testRouter)
app.use('/api/qr', qrRouter)

// default to 404 page if the resource is not found
app.get('/*abc', (req: Request, res: Response) => res.status(404).sendFile(frontendPath('404.html')))

// Start server
const port = process.env.PORT ?? 3000
app.listen(port as number, '0.0.0.0', () => {
    console.log(`App listening at http://localhost:${port}`);
});
