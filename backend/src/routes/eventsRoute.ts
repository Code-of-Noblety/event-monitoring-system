import { Router } from "express";
import { auth } from "../middleware/authMiddleware.js";
import { Event } from "../models/Event.js";
import { createEvent, getIncomingEvents } from "../controllers/eventController.js";

const eventsRouter = Router();

eventsRouter.post('/', auth, createEvent)
eventsRouter.get('/get-event-names', getIncomingEvents)

// eventsRouter.get('/:eventId{/*abc}', auth, async (req, res, next) => {
//     const userId = req.userToken.uid;
//     const eventId = req.params.eventId;

//     req.eventData = await fetchAuthorizedEvent(userId, eventId);
//     next()
// })

// eventsRouter.get('/:eventId', auth, (req, res, next) => {
//     if (!req.eventData) return next();
//     res.sendFile(frontendPath('event.html'));
// })

// eventsRouter.get('/:eventId/event-data', (req, res, next) => {
//     if (!req.eventData) return res.status(404).send({message: "event data not found"});
//     res.status(200).send({eventData: req.eventData})
// })

export default eventsRouter