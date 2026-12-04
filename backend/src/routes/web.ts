import { Router, type Request, type Response } from "express";
import { auth, webAuth } from "../middleware/authMiddleware.js";
import { frontendPath, testPath } from "../utils/pathHelper.js";
import { accessLogin, accessRegister, handleLoginRequest, handleRegisterRequest } from "../controllers/authController.js";
import { accessMainPage, logout } from "../controllers/indexController.js";
const webRouter = Router();

// pages
webRouter.get('/', (req: Request, res: Response) => res.redirect('/main'));
webRouter.get('/main', auth, webAuth, accessMainPage);

// login
webRouter.get('/login', auth, accessLogin);
webRouter.post('/login', auth, handleLoginRequest);

// register
webRouter.get('/register', auth, accessRegister);
webRouter.post('/register', auth, handleRegisterRequest);

webRouter.post('/logout', logout);

// testing
webRouter.get('/scanQR', auth, webAuth, (req: Request, res: Response) => res.sendFile(testPath('scanQR.html')));
webRouter.get('/register-event', (req: Request, res: Response) => res.sendFile(frontendPath('register-event.html')))

export default webRouter;