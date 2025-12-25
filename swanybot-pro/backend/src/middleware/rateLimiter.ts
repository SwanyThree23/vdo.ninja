import { RateLimiterMemory } from 'rate-limiter-flexible';
import type { Request, Response, NextFunction } from 'express';

const RATE_LIMIT_FREE = parseInt(process.env.RATE_LIMIT_FREE_TIER || '10', 10);
const RATE_LIMIT_PRO = parseInt(process.env.RATE_LIMIT_PRO_TIER || '100', 10);
const RATE_LIMIT_WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '3600000', 10);

const freeLimiter = new RateLimiterMemory({
  points: RATE_LIMIT_FREE,
  duration: RATE_LIMIT_WINDOW_MS / 1000,
});

const proLimiter = new RateLimiterMemory({
  points: RATE_LIMIT_PRO,
  duration: RATE_LIMIT_WINDOW_MS / 1000,
});

const enterpriseLimiter = new RateLimiterMemory({
  points: 10000, // Essentially unlimited
  duration: RATE_LIMIT_WINDOW_MS / 1000,
});

export function createRateLimiter() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.replace('Bearer ', '');

    // If no token, use IP-based rate limiting with free tier limits
    const key = token || req.ip || 'anonymous';

    // Determine which limiter to use based on user tier
    // This would ideally be determined after auth, but we'll use a simplified approach
    let limiter = freeLimiter;

    // Check if this is a pro or enterprise user (simplified check via header)
    const tier = req.headers['x-user-tier'] as string | undefined;
    if (tier === 'pro') {
      limiter = proLimiter;
    } else if (tier === 'enterprise') {
      limiter = enterpriseLimiter;
    }

    try {
      await limiter.consume(key);
      next();
    } catch {
      res.status(429).json({
        errors: [
          {
            message: 'Too many requests. Please try again later.',
            extensions: {
              code: 'RATE_LIMITED',
              retryAfter: RATE_LIMIT_WINDOW_MS / 1000,
            },
          },
        ],
      });
    }
  };
}
