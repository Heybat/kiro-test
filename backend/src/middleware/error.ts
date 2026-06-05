import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { AppError, ValidationError } from '../utils/errors';

export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error({
    requestId: (req as any).id,
    message: err.message,
    stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  if (err instanceof ValidationError) {
    res.status(422).json({ error: err.message, details: err.details });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // Unknown errors — return generic response (SECURITY-09)
  res.status(500).json({ error: 'Internal server error' });
}
