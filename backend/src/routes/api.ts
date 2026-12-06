import { Router } from "express";
import { apiAdminAuth, apiAuth, auth } from "../middleware/authMiddleware.js";
import { deleteRegistration, getAttendedStudents, getEventRegistrations, getRegistrationCounts, handleStudentRegistration, markAttendance, markAttendanceQR, unmarkAttendance } from "../controllers/eventRegistrationController.js";
import { createEvent, deleteEvent, getEvents, getUpcomingEvents, updateEvent } from "../controllers/eventController.js";
import { batchCreateStudents, createStudent, deleteStudent, getStudents, updateStudent } from "../controllers/studentController.js";
import { validateIdInteger } from "../middleware/validation.js";
import { getUsername } from "../controllers/userController.js";

const apiRouter = Router();

// users/admin
apiRouter.get('/user/get-username', auth, apiAuth, getUsername)

// events
apiRouter.post('/events/create', auth, apiAuth, apiAdminAuth, createEvent);
apiRouter.get('/events/get-upcoming-events', getUpcomingEvents);
apiRouter.get('/events/get-events', auth, apiAuth, getEvents);
apiRouter.patch('/events/update/:eventId', auth, apiAuth, apiAdminAuth, validateIdInteger, updateEvent)
apiRouter.delete('/events/delete/:eventId', auth, apiAuth, apiAdminAuth, validateIdInteger, deleteEvent)

// students
apiRouter.post('/students/create', auth, apiAuth, createStudent);
apiRouter.get('/students/get-students', auth, apiAuth, getStudents);
apiRouter.patch('/students/update/:studentNumber', auth, apiAuth, validateIdInteger, updateStudent);	
apiRouter.delete('/students/delete/:studentNumber', auth, apiAuth, validateIdInteger, deleteStudent);
apiRouter.post('/students/batch-create', auth, apiAuth, batchCreateStudents);

// registrations
apiRouter.get('/registration/get/:eventId', auth, apiAuth, validateIdInteger, getEventRegistrations);
apiRouter.patch('/registration/mark-attendance-qr/:eventId', auth, apiAuth, validateIdInteger, markAttendanceQR);
apiRouter.patch('/registration/mark-attendance/:eventId/:studentNumber', auth, apiAuth, validateIdInteger, markAttendance)
apiRouter.patch('/registration/unmark-attendance/:eventId/:studentNumber', auth, apiAuth, validateIdInteger, unmarkAttendance)

apiRouter.post('/registration/register', handleStudentRegistration);
apiRouter.delete('/registration/delete/:eventId/:studentNumber', auth, apiAuth, validateIdInteger, deleteRegistration);

apiRouter.get('/registration/get-counts', auth, apiAuth, getRegistrationCounts);
apiRouter.get('/registration/get-recent-attendance/:eventId', auth, apiAuth, validateIdInteger, getAttendedStudents);

export default apiRouter;