import type { Request, Response } from "express";
import { Event } from "../models/Event.js";

export async function createEvent(req: Request, res: Response) {
    const admin_id = req.userToken.uid
    const name = req.body.name
    const description = req.body.description
    const startDate = req.body.startDate
    const endDate = req.body.endDate
    const venue = req.body.venue

    // no validation yet
    const insertToDb = await Event.create(admin_id, name, description, startDate, endDate, venue);
    if (!insertToDb) return res.status(500).json({message: "Failed to create the event"})

    res.status(200).json({message: "Event successfully created"})
}

export async function getUpcomingEvents(req: Request, res: Response) {
    const events = await Event.getUpcomingEventNames();
    res.json(events);
}

export async function getEvents(req: Request, res: Response) {
    const eventsRaw = await Event.getAllWithRegistrationCount();
    const eventsCleaned = eventsRaw.map(({ admin_id, ...rest }) => rest);
    res.json(eventsCleaned);
}

export async function updateEvent(req: Request, res: Response) {
    const eventId = req.numericParams!.eventId!
    const name = req.body.name
    const description = req.body.description
    const startDate = req.body.startDate
    const endDate = req.body.endDate
    const venue = req.body.venue

    const updateEventResult = await Event.updateEvent(eventId, name, description, startDate, endDate, venue);
    if (updateEventResult) return res.status(200).json("Success");
    return res.status(500).json("Unable to update event");
}

export async function deleteEvent(req: Request, res: Response) {
    let eventId = req.numericParams!.eventId!
    const deleteEventResult = await Event.deleteEvent(eventId)
    if (deleteEventResult) return res.status(200).json("Success");
    return res.status(500).json("Unable to delete event");
}