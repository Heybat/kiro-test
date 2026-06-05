import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

const windowMs = parseInt(env.RATE_LIMIT_WINDOW_MS, 10);

export const loginRateLimit = rateLimit({
  windowMs,
  max: parseInt(env.RATE_LIMIT_LOGIN_MAX, 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' },
});

export const registrationRateLimit = rateLimit({
  windowMs,
  max: parseInt(env.RATE_LIMIT_REGISTER_MAX, 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});
