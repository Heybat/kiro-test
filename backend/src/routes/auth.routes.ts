import { Router } from 'express';
import { login } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate';
import { loginRateLimit } from '../middleware/rateLimit';
import { loginSchema } from '../validators/auth.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/login', loginRateLimit, validateBody(loginSchema), asyncHandler(login));

export default router;
