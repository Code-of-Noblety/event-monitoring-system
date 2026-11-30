import type { Request, Response } from "express";
import { Event } from "../models/Event.js";

export async function createEvent(req: Request, res: Response) {
    if (!req.userToken) return res.status(400).json({message: "Unknown user. Please relogin."});
    if (req.userToken.role !== 'admin') return res.status(400).json({message: "Please request for admin role to create events"});

    const admin_id = req.userToken.uid
    const name = req.body.name
    const description = req.body.description
    const start_date = req.body['start-date']
    const end_date = req.body['end-date']

    // no validation yet
    const insertToDb = await Event.create(admin_id, name, description, start_date, end_date);
    if (!insertToDb) return res.status(400).json({message: "Failed to create the event"})

    res.status(200).json({message: "Event successfully created"})
}

// for now doesnt take into account if its past event or incoming
export async function getIncomingEvents(req: Request, res: Response) {
    const events = await Event.getIncomingEventNames();
    res.json({events: events});
}