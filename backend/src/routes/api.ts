import { Router } from "express";
import { apiAdminAuth, apiAuth, auth } from "../middleware/authMiddleware.js";
import { handleStudentRegistration, processQRCode } from "../controllers/qrController.js";
import { createEvent, getUpcomingEvents } from "../controllers/eventController.js";
import { getStudents } from "../controllers/studentController.js";

const apiRouter = Router();

// events
apiRouter.post('/events/create', auth, apiAuth, apiAdminAuth, createEvent);
apiRouter.get('/events/get-upcoming-event-names', getUpcomingEvents);

// admin/staff verifies token
apiRouter.post('/qr/scan', auth, apiAuth, processQRCode);
apiRouter.post('/qr/get', handleStudentRegistration);

apiRouter.get('/students/get-all', auth, apiAuth, getStudents);

export default apiRouter;