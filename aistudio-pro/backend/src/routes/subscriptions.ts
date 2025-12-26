import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { AuthenticatedRequest, SUBSCRIPTION_PLANS, TIER_LIMITS } from '../types/index.js';
import {
  createSubscriptionCheckout,
  cancelSubscription,
} from '../services/stripe.js';
import { prisma } from '../utils/prisma.js';

const router = Router();

// Get available plans
router.get('/plans', (_req, res: Response) => {
  res.json({
    success: true,
    data: {
      plans: Object.entries(SUBSCRIPTION_PLANS).map(([key, plan]) => ({
        id: key,
        ...plan,
        features: TIER_LIMITS[plan.tier],
      })),
      tiers: TIER_LIMITS,
    },
  });
});

// Create subscription checkout session
router.post('/create', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { tier, isAnnual } = req.body;

    if (!tier || !['pro', 'enterprise'].includes(tier)) {
      return res.status(400).json({
        error: 'Invalid tier',
        message: 'Tier must be "pro" or "enterprise"',
      });
    }

    // Check if user already has an active subscription
    if (req.user!.stripeSubscriptionId) {
      return res.status(400).json({
        error: 'Already subscribed',
        message: 'You already have an active subscription',
        currentTier: req.user!.tier,
      });
    }

    const { sessionId, url } = await createSubscriptionCheckout(
      req.user!.id,
      tier,
      isAnnual || false
    );

    res.json({
      success: true,
      data: {
        sessionId,
        url,
      },
    });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create subscription checkout',
    });
  }
});

// Get current subscription
router.get('/current', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        tier: true,
        credits: true,
        stripeSubscriptionId: true,
        stripeCustomerId: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let subscription = null;
    if (user.stripeSubscriptionId) {
      subscription = await prisma.subscription.findUnique({
        where: { stripeSubscriptionId: user.stripeSubscriptionId },
      });
    }

    const tierLimits = TIER_LIMITS[user.tier] || TIER_LIMITS.free;

    res.json({
      success: true,
      data: {
        tier: user.tier,
        credits: user.credits,
        maxCredits: tierLimits.maxCreditsPerMonth,
        limits: tierLimits,
        subscription: subscription
          ? {
              status: subscription.status,
              currentPeriodEnd: subscription.currentPeriodEnd,
              cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
            }
          : null,
      },
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch subscription details',
    });
  }
});

// Cancel subscription
router.post('/cancel', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user!.stripeSubscriptionId) {
      return res.status(400).json({
        error: 'No subscription',
        message: 'You do not have an active subscription to cancel',
      });
    }

    await cancelSubscription(req.user!.id);

    res.json({
      success: true,
      message: 'Subscription will be cancelled at the end of the billing period',
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to cancel subscription',
    });
  }
});

// Upgrade/downgrade subscription
router.post('/change', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { newTier, isAnnual } = req.body;

    if (!newTier || !['pro', 'enterprise'].includes(newTier)) {
      return res.status(400).json({
        error: 'Invalid tier',
        message: 'Tier must be "pro" or "enterprise"',
      });
    }

    if (req.user!.tier === newTier) {
      return res.status(400).json({
        error: 'Same tier',
        message: 'You are already on this tier',
      });
    }

    // For now, create a new checkout - in production, use Stripe's subscription update API
    const { sessionId, url } = await createSubscriptionCheckout(
      req.user!.id,
      newTier,
      isAnnual || false
    );

    res.json({
      success: true,
      data: {
        sessionId,
        url,
      },
    });
  } catch (error) {
    console.error('Change subscription error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to change subscription',
    });
  }
});

export default router;
