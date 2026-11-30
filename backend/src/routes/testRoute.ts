import { Router, type Request, type Response } from "express";
import { auth } from "../middleware/authMiddleware.js";
import { testPath } from "../utils/pathHelper.js";

const testRouter = Router();

testRouter.get('/scanQR', auth, (req: Request, res: Response) => {
	if (req.authenticated) return res.redirect('/login');
	return res.sendFile(testPath('scanQR.html'))
});
testRouter.get('/getQR', (req: Request, res: Response) => {
	return res.sendFile(testPath('getQR.html'))
})

export default testRouter;