import { Router } from "express";
import { apiAdminAuth, apiAuth, auth } from "../middleware/authMiddleware.js";
import { deleteRegistration, getAttendedStudents, getEventRegistrations, getRegistrationCounts, handleStudentRegistration, markAttendance, markAttendanceQR, unmarkAttendance } from "../controllers/eventRegistrationController.js";
import { createEvent, deleteEvent, getEvents, getActiveEvents, updateEvent } from "../controllers/eventController.js";
import { batchCreateStudents, batchDeleteStudents, createStudent, deleteStudent, getStudents, updateStudent } from "../controllers/studentController.js";
import { validateIdInteger } from "../middleware/validation.js";
import { getUsername } from "../controllers/userController.js";
import { apiLimiter, strictLimiter } from "../middleware/rateLimiting.js";

const apiRouter = Router();

// public api
apiRouter.post('/registration/register', strictLimiter, handleStudentRegistration);
apiRouter.get('/events/get-active-events', apiLimiter, getActiveEvents);

// below are api for authorized users only
apiRouter.use(auth, apiAuth)
apiRouter.use(apiLimiter)

// users/admin
apiRouter.get('/user/get-username', getUsername)

// events
apiRouter.get('/events/get-events', getEvents);
apiRouter.post('/events/create', apiAdminAuth, createEvent);
apiRouter.patch('/events/update/:eventId', apiAdminAuth, validateIdInteger, updateEvent)
apiRouter.delete('/events/delete/:eventId', apiAdminAuth, validateIdInteger, deleteEvent)

// students
apiRouter.get('/students/get-students', getStudents);
apiRouter.post('/students/create', apiAdminAuth, createStudent);
apiRouter.patch('/students/update/:studentNumber', apiAdminAuth, validateIdInteger, updateStudent);	
apiRouter.delete('/students/delete/:studentNumber', apiAdminAuth, validateIdInteger, deleteStudent);
apiRouter.post('/students/batch-create', apiAdminAuth, batchCreateStudents);
apiRouter.delete('/students/batch-delete', apiAdminAuth, batchDeleteStudents)

// registrations
apiRouter.get('/registration/get/:eventId', validateIdInteger, getEventRegistrations);
apiRouter.patch('/registration/mark-attendance-qr/:eventId', validateIdInteger, markAttendanceQR);
apiRouter.patch('/registration/mark-attendance/:eventId/:studentNumber', validateIdInteger, markAttendance)
apiRouter.patch('/registration/unmark-attendance/:eventId/:studentNumber', validateIdInteger, unmarkAttendance)

apiRouter.delete('/registration/delete/:eventId/:studentNumber', apiAdminAuth, validateIdInteger, deleteRegistration);

apiRouter.get('/registration/get-counts', getRegistrationCounts);
apiRouter.get('/registration/get-recent-attendance/:eventId', validateIdInteger, getAttendedStudents);

export default apiRouter;