import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { redis } from '../utils/redis.js';
import { AuthenticatedRequest, TIER_LIMITS } from '../types/index.js';

// Global rate limiter - 100 requests per 15 minutes
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the rate limit. Please try again later.',
    retryAfter: 15 * 60,
  },
  keyGenerator: (req: Request) => {
    return req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
  },
});

// Auth rate limiter - stricter limits for auth endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts',
    message: 'Please try again later.',
    retryAfter: 15 * 60,
  },
  keyGenerator: (req: Request) => {
    return req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
  },
});

// Tier-based rate limiter using Redis
export const tierRateLimiter = async (
  req: AuthenticatedRequest,
  res: Response,
  next: () => void
) => {
  if (!req.user) {
    return next();
  }

  const tier = req.user.tier || 'free';
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.free;
  const maxRequests = limits.rateLimit;
  const windowMs = 60 * 1000; // 1 minute window

  const key = `rate_limit:${req.user.id}`;

  try {
    const current = await redis.incr(key);

    if (current === 1) {
      await redis.pexpire(key, windowMs);
    }

    // Add rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - current));

    const ttl = await redis.pttl(key);
    res.setHeader('X-RateLimit-Reset', Math.ceil((Date.now() + ttl) / 1000));

    if (current > maxRequests) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: `You have exceeded your tier's rate limit of ${maxRequests} requests per minute.`,
        shouldUpgrade: tier === 'free',
        retryAfter: Math.ceil(ttl / 1000),
      });
    }

    next();
  } catch (error) {
    // If Redis fails, allow the request but log the error
    console.error('Rate limiter error:', error);
    next();
  }
};

// Credit-based rate limiter for expensive operations
export const creditRateLimiter = (creditCost: number) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: () => void
  ) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    if (req.user.credits < creditCost) {
      return res.status(403).json({
        error: 'Insufficient credits',
        message: `This action requires ${creditCost} credits. You have ${req.user.credits} credits.`,
        shouldUpgrade: true,
        creditsNeeded: creditCost,
        creditsAvailable: req.user.credits,
      });
    }

    next();
  };
};
