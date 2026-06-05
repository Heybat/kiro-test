import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboard.controller';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/admin/dashboard/stats', authMiddleware, requireRole('ADMIN'), asyncHandler(getDashboardStats));

export default router;
