import { Router, type Request, type Response } from "express";
import { auth } from "../middleware/authMiddleware.js";
import { handleStudentRegistration, processQRCode } from "../controllers/qrController.js";

const qrRouter = Router();

// admin/staff verifies token
qrRouter.get('/scan', auth, processQRCode);
qrRouter.post('/getQR', handleStudentRegistration)

export default qrRouter;