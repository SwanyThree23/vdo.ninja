import { Request, Response, NextFunction } from 'express';

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const start = Date.now();

  // Log when response finishes
  res.on('finish', () => {
    const duration = Date.now() - start;
    const log = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent']?.substring(0, 100),
    };

    // Color-code based on status
    if (res.statusCode >= 500) {
      console.error('ERROR:', JSON.stringify(log));
    } else if (res.statusCode >= 400) {
      console.warn('WARN:', JSON.stringify(log));
    } else if (process.env.NODE_ENV === 'development') {
      console.log('INFO:', JSON.stringify(log));
    }
  });

  next();
};
