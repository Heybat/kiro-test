import { Router } from 'express';
import {
  listPublicEvents,
  getPublicEventById,
  adminListEvents,
  adminCreateEvent,
  adminUpdateEvent,
  adminDeleteEvent,
} from '../controllers/event.controller';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { validateBody } from '../middleware/validate';
import { createEventSchema, updateEventSchema } from '../validators/event.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Public
router.get('/', asyncHandler(listPublicEvents));
router.get('/:id', asyncHandler(getPublicEventById));

// Admin
router.get('/admin/events', authMiddleware, requireRole('ADMIN'), asyncHandler(adminListEvents));
router.post('/admin/events', authMiddleware, requireRole('ADMIN'), validateBody(createEventSchema), asyncHandler(adminCreateEvent));
router.put('/admin/events/:id', authMiddleware, requireRole('ADMIN'), validateBody(updateEventSchema), asyncHandler(adminUpdateEvent));
router.delete('/admin/events/:id', authMiddleware, requireRole('ADMIN'), asyncHandler(adminDeleteEvent));

export default router;
