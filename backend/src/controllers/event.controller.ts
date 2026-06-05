import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { parsePagination } from '../utils/pagination';

export async function listPublicEvents(req: Request, res: Response): Promise<void> {
  const { page, pageSize } = parsePagination(req.query as any);
  const { search, dateFrom, dateTo, sortBy, sortOrder } = req.query as any;
  const result = await eventService.getPublishedEvents({ page, pageSize, search, dateFrom, dateTo, sortBy, sortOrder });
  res.json(result);
}

export async function getPublicEventById(req: Request, res: Response): Promise<void> {
  const event = await eventService.getPublishedEventById(parseInt(req.params.id, 10));
  res.json(event);
}

export async function adminListEvents(req: Request, res: Response): Promise<void> {
  const { page, pageSize } = parsePagination(req.query as any);
  const { status, sortBy, sortOrder, includeDeleted } = req.query as any;
  const result = await eventService.getAllAdminEvents({
    page, pageSize, status, sortBy, sortOrder,
    includeDeleted: includeDeleted === 'true',
  });
  res.json(result);
}

export async function adminCreateEvent(req: Request, res: Response): Promise<void> {
  const event = await eventService.createEvent(req.body);
  res.status(201).json(event);
}

export async function adminUpdateEvent(req: Request, res: Response): Promise<void> {
  const event = await eventService.updateEvent(parseInt(req.params.id, 10), req.body);
  res.json(event);
}

export async function adminDeleteEvent(req: Request, res: Response): Promise<void> {
  await eventService.deleteEvent(parseInt(req.params.id, 10));
  res.json({ message: 'Event deleted' });
}
