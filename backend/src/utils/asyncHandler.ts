import { Request, Response, NextFunction } from 'express';

/**
 * Wraps an async route handler to catch rejected promises
 * and forward them to Express error middleware.
 * Required because Express 4 does not natively catch async errors.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}
