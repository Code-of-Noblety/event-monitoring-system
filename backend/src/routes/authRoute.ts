import { Router } from "express";
import { auth } from "../middleware/authMiddleware.js";
import { frontendPath } from "../utils/pathHelper.js";
import { accessLogin, accessRegister, handleLoginRequest, handleRegisterRequest } from "../controllers/authController.js";
const authRouter = Router();

// login
authRouter.get('/login', auth, accessLogin);
authRouter.post('/login', auth, handleLoginRequest);

// register
authRouter.get('/register', auth, accessRegister);
authRouter.post('/register', auth, handleRegisterRequest);


export default authRouter;