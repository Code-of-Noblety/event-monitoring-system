import type { Request, Response } from "express";
import { Event } from "../models/Event.js";

export async function createEvent(req: Request, res: Response) {
    const admin_id = req.userToken.uid
    const name = req.body.name
    const description = req.body.description
    const start_date = req.body.start_date
    const end_date = req.body.end_date
    const venue = req.body.venue

    console.log(start_date, end_date);

    console.log(req.userToken, admin_id, name, description, start_date, end_date, venue);

    // no validation yet
    const insertToDb = await Event.create(admin_id, name, description, start_date, end_date, venue);
    if (!insertToDb) return res.status(500).json({message: "Failed to create the event"})

    res.status(200).json({message: "Event successfully created"})
}

// for now doesnt take into account if its past event or incoming
export async function getUpcomingEvents(req: Request, res: Response) {
    const events = await Event.getIncomingEventNames();
    res.json({events: events});
}

export async function getEvents(req: Request, res: Response) {
    const eventsRaw = await Event.getAllWithRegistrationCount();
    const eventsCleaned = eventsRaw.map(({ admin_id, ...rest }) => rest);
    res.json(eventsCleaned);
}

export async function updateEvent(req: Request, res: Response) {
    let eventId = req.params.eventId
    if (typeof eventId !== "string") return res.status(400).json("No event id provided")
    const trimmed = eventId.trim();
    if (!/^\d+$/.test(trimmed)) return res.status(400).json("malformed string integer");
    const trimmedEventId = Number(trimmed)

    const name = req.body.name
    const description = req.body.description
    const start_date = req.body.start_date
    const end_date = req.body.end_date
    const venue = req.body.venue

    const updateEventResult = await Event.updateEvent(trimmedEventId, name, description, start_date, end_date, venue);
    if (updateEventResult) return res.status(200).json("Success");
    return res.status(500).json("Unable to update event");
}

export async function deleteEvent(req: Request, res: Response) {
    let eventId = req.params.eventId
    if (typeof eventId !== "string") return res.status(400).json("No event id provided")
    const trimmed = eventId.trim();
    if (!/^\d+$/.test(trimmed)) return res.status(400).json("malformed string integer");
    const trimmedEventId = Number(trimmed)
    
    const deleteEventResult = await Event.deleteEvent(trimmedEventId)
    if (deleteEventResult) return res.status(200).json("Success");
    return res.status(500).json("Unable to delete event");

}