import { Request, Response } from 'express';
import { registrationService } from '../services/registration.service';
import { parsePagination } from '../utils/pagination';

export async function createRegistration(req: Request, res: Response): Promise<void> {
  const confirmation = await registrationService.createRegistration(req.body);
  res.status(201).json(confirmation);
}

export async function adminListRegistrations(req: Request, res: Response): Promise<void> {
  const { page, pageSize } = parsePagination(req.query as any);
  const { eventId, search, sortBy, sortOrder } = req.query as any;
  const result = await registrationService.getRegistrations({
    page, pageSize,
    eventId: eventId ? parseInt(eventId, 10) : undefined,
    search, sortBy, sortOrder,
  });
  res.json(result);
}

export async function adminGetRegistrationById(req: Request, res: Response): Promise<void> {
  const reg = await registrationService.getRegistrationById(parseInt(req.params.id, 10));
  res.json(reg);
}

export async function adminCancelRegistration(req: Request, res: Response): Promise<void> {
  await registrationService.cancelRegistration(parseInt(req.params.id, 10));
  res.json({ message: 'Registration cancelled' });
}

export async function adminResendEmail(req: Request, res: Response): Promise<void> {
  await registrationService.resendConfirmationEmail(parseInt(req.params.id, 10));
  res.json({ message: 'Confirmation email resent' });
}
