import { Request, Response } from 'express';
import { eventService } from '../services/event.service';

export async function getDashboardStats(_req: Request, res: Response): Promise<void> {
  const stats = await eventService.getDashboardStats();
  res.json(stats);
}
