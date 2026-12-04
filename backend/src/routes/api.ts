import { Router } from "express";
import { apiAdminAuth, apiAuth, auth } from "../middleware/authMiddleware.js";
import { handleStudentRegistration, processQRCode } from "../controllers/qrController.js";
import { createEvent, deleteEvent, getEvents, getUpcomingEvents, updateEvent } from "../controllers/eventController.js";
import { createStudent, deleteStudent, getStudents, updateStudent } from "../controllers/studentController.js";

const apiRouter = Router();

// events
apiRouter.post('/events/create', auth, apiAuth, apiAdminAuth, createEvent);
apiRouter.get('/events/get-upcoming-event-names', getUpcomingEvents);
apiRouter.get('/events/get-events', auth, apiAuth, getEvents);
apiRouter.put('/events/update/:eventId', auth, apiAuth, apiAdminAuth, updateEvent)
apiRouter.delete('/events/delete/:eventId', auth, apiAuth, apiAdminAuth, deleteEvent)

// admin/staff verifies token
apiRouter.post('/qr/scan', auth, apiAuth, processQRCode);
apiRouter.post('/qr/get', handleStudentRegistration);

// students
apiRouter.post('/students/create', auth, apiAuth, createStudent);
apiRouter.get('/students/get-students', auth, apiAuth, getStudents);
apiRouter.put('/students/update/:studentNumber', auth, apiAuth, updateStudent)
apiRouter.delete('/students/delete/:studentNumber', auth, apiAuth, deleteStudent);

export default apiRouter;