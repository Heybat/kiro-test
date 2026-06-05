import { Router } from 'express';
import {
  createRegistration,
  adminListRegistrations,
  adminGetRegistrationById,
  adminCancelRegistration,
  adminResendEmail,
} from '../controllers/registration.controller';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { validateBody } from '../middleware/validate';
import { createRegistrationSchema } from '../validators/registration.validator';
import { registrationRateLimit } from '../middleware/rateLimit';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Public
router.post('/', registrationRateLimit, validateBody(createRegistrationSchema), asyncHandler(createRegistration));

// Admin
router.get('/admin/registrations', authMiddleware, requireRole('ADMIN'), asyncHandler(adminListRegistrations));
router.get('/admin/registrations/:id', authMiddleware, requireRole('ADMIN'), asyncHandler(adminGetRegistrationById));
router.delete('/admin/registrations/:id', authMiddleware, requireRole('ADMIN'), asyncHandler(adminCancelRegistration));
router.post('/admin/registrations/:id/resend-email', authMiddleware, requireRole('ADMIN'), asyncHandler(adminResendEmail));

export default router;
