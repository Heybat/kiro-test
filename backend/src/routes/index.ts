import { Router } from 'express';
import authRoutes from './auth.routes';
import eventRoutes from './event.routes';
import registrationRoutes from './registration.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.use('/api/auth', authRoutes);
router.use('/api/events', eventRoutes);
router.use('/api/registrations', registrationRoutes);
router.use('/api', dashboardRoutes);

export default router;
