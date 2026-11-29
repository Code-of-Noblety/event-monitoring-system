import { Router, type Request, type Response } from "express";
import { auth } from "../middleware/authMiddleware.js";
import { frontendPath } from "../utils/pathHelper.js";
import { accessMainPage, logout } from "../controllers/indexController.js";

const indexRouter = Router();

indexRouter.get('/', (req: Request, res: Response) => res.redirect('/main'));
indexRouter.get('/main', auth, accessMainPage);
indexRouter.post('/logout', logout);

export default indexRouter;