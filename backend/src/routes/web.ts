import { Router, type Request, type Response } from "express";
import { auth, webAuth } from "../middleware/authMiddleware.js";
import { authLimiter, webLimiter } from "../middleware/rateLimiting.js";
import { frontendPath } from "../utils/pathHelper.js";
import { accessLogin, accessRegister, handleLoginRequest, handleRegisterRequest } from "../controllers/authController.js";
import { accessMainPage, logout } from "../controllers/indexController.js";
const webRouter = Router();

// pages
webRouter.post('/login', authLimiter, auth, handleLoginRequest);
webRouter.post('/register', authLimiter, auth, handleRegisterRequest);
webRouter.post('/logout', authLimiter, logout);

webRouter.use(webLimiter);

webRouter.get('/', (req: Request, res: Response) => res.sendFile(frontendPath('register-event.html')));
webRouter.get('/dashboard', auth, webAuth, accessMainPage);
webRouter.get('/login', auth, accessLogin);
webRouter.get('/register', auth, accessRegister);

export default webRouter;