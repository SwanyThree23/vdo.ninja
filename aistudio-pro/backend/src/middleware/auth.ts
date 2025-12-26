import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { prisma } from '../utils/prisma.js';
import { AuthenticatedRequest, AuthenticatedUser } from '../types/index.js';

// Authenticate middleware - verifies JWT and attaches user to request
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No valid authentication token provided',
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      });
    }

    // Fetch fresh user data from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        tier: true,
        credits: true,
        usage: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
        referralCode: true,
        referralEarnings: true,
        lastActive: true,
        createdAt: true,
        lockedUntil: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User not found',
      });
    }

    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const remainingTime = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000
      );
      return res.status(403).json({
        error: 'Account locked',
        message: `Account is locked. Try again in ${remainingTime} minutes.`,
      });
    }

    // Update last active timestamp (async, don't wait)
    prisma.user
      .update({
        where: { id: user.id },
        data: { lastActive: new Date() },
      })
      .catch((err) => console.error('Error updating lastActive:', err));

    req.user = user as AuthenticatedUser;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during authentication',
    });
  }
};

// Optional auth - attaches user if token present, but doesn't require it
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.substring(7);
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    return next();
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        tier: true,
        credits: true,
        usage: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
        referralCode: true,
        referralEarnings: true,
        lastActive: true,
        createdAt: true,
        lockedUntil: true,
      },
    });

    if (user && (!user.lockedUntil || new Date() >= user.lockedUntil)) {
      req.user = user as AuthenticatedUser;
    }
  } catch (error) {
    console.error('Optional auth error:', error);
  }

  next();
};

// Require specific tier
export const requireTier = (...allowedTiers: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    if (!allowedTiers.includes(req.user.tier)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `This feature requires one of the following tiers: ${allowedTiers.join(', ')}`,
        shouldUpgrade: true,
        currentTier: req.user.tier,
        requiredTiers: allowedTiers,
      });
    }

    next();
  };
};

// Require API access (pro and enterprise tiers)
export const requireApiAccess = requireTier('pro', 'enterprise');

// Require enterprise tier
export const requireEnterprise = requireTier('enterprise');
