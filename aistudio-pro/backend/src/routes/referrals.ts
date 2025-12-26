import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { AuthenticatedRequest } from '../types/index.js';
import { referralTrackSchema } from '../utils/validation.js';
import { createAuditLog, AUDIT_ACTIONS } from '../services/audit.js';
import { prisma } from '../utils/prisma.js';

const router = Router();
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Generate referral code (authenticated)
router.post('/generate', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Check if user already has a referral
    let referral = await prisma.referral.findFirst({
      where: { userId: req.user!.id },
    });

    if (!referral) {
      // Generate new referral code
      const code = uuidv4().substring(0, 8).toUpperCase();

      referral = await prisma.referral.create({
        data: {
          userId: req.user!.id,
          code,
        },
      });

      // Update user's referral code
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { referralCode: code },
      });

      await createAuditLog({
        userId: req.user!.id,
        action: AUDIT_ACTIONS.REFERRAL_CODE_CREATED,
        ipAddress: req.ip || '',
        userAgent: req.headers['user-agent'] || '',
        metadata: { code },
      });
    }

    res.json({
      success: true,
      data: {
        code: referral.code,
        url: `${FRONTEND_URL}/signup?ref=${referral.code}`,
        stats: {
          clicks: referral.clicks,
          conversions: referral.conversions,
          earnings: referral.earnings,
        },
      },
    });
  } catch (error) {
    console.error('Generate referral error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to generate referral code',
    });
  }
});

// Track referral click/conversion (public)
router.post('/track', optionalAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { code, event } = referralTrackSchema.parse(req.body);

    const referral = await prisma.referral.findUnique({
      where: { code },
    });

    if (!referral) {
      return res.status(404).json({
        error: 'Referral not found',
        message: 'Invalid referral code',
      });
    }

    if (!referral.isActive) {
      return res.status(400).json({
        error: 'Referral inactive',
        message: 'This referral code is no longer active',
      });
    }

    if (event === 'click') {
      await prisma.referral.update({
        where: { id: referral.id },
        data: { clicks: { increment: 1 } },
      });

      await createAuditLog({
        userId: referral.userId,
        action: AUDIT_ACTIONS.REFERRAL_CLICK,
        ipAddress: req.ip || '',
        userAgent: req.headers['user-agent'] || '',
        metadata: { code },
      });
    }

    // Note: Conversions are handled by Stripe webhook when subscription is created

    res.json({
      success: true,
      message: 'Referral tracked',
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        details: error,
      });
    }
    console.error('Track referral error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to track referral',
    });
  }
});

// Get referral stats (authenticated)
router.get('/stats', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const referral = await prisma.referral.findFirst({
      where: { userId: req.user!.id },
    });

    if (!referral) {
      return res.json({
        success: true,
        data: {
          hasReferral: false,
          message: 'Generate a referral code to start earning',
        },
      });
    }

    // Get conversion history
    const conversions = await prisma.auditLog.findMany({
      where: {
        userId: req.user!.id,
        action: AUDIT_ACTIONS.REFERRAL_CONVERSION,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Calculate monthly stats
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const monthlyConversions = await prisma.auditLog.count({
      where: {
        userId: req.user!.id,
        action: AUDIT_ACTIONS.REFERRAL_CONVERSION,
        createdAt: { gte: thisMonth },
      },
    });

    res.json({
      success: true,
      data: {
        hasReferral: true,
        code: referral.code,
        url: `${FRONTEND_URL}/signup?ref=${referral.code}`,
        stats: {
          totalClicks: referral.clicks,
          totalConversions: referral.conversions,
          totalEarnings: referral.earnings,
          conversionRate:
            referral.clicks > 0
              ? ((referral.conversions / referral.clicks) * 100).toFixed(2)
              : '0.00',
          monthlyConversions,
        },
        recentConversions: conversions.map((c) => ({
          date: c.createdAt,
          metadata: c.metadata,
        })),
        commissionRate: '30%',
        payoutThreshold: 50,
        currentBalance: req.user!.referralEarnings,
      },
    });
  } catch (error) {
    console.error('Get referral stats error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch referral stats',
    });
  }
});

// Request payout (authenticated)
router.post('/payout', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { paypalEmail } = req.body;
    const minPayout = 50;

    if (req.user!.referralEarnings < minPayout) {
      return res.status(400).json({
        error: 'Minimum not met',
        message: `Minimum payout is $${minPayout}. Current balance: $${req.user!.referralEarnings.toFixed(2)}`,
      });
    }

    if (!paypalEmail) {
      return res.status(400).json({
        error: 'Missing PayPal email',
        message: 'PayPal email is required for payout',
      });
    }

    // In production, integrate with PayPal Payouts API
    // For now, just log the request
    await createAuditLog({
      userId: req.user!.id,
      action: AUDIT_ACTIONS.REFERRAL_PAYOUT,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      metadata: {
        amount: req.user!.referralEarnings,
        paypalEmail,
        status: 'pending',
      },
    });

    // Reset earnings (in production, only after successful payout)
    // await prisma.user.update({
    //   where: { id: req.user!.id },
    //   data: { referralEarnings: 0 },
    // });

    res.json({
      success: true,
      message: 'Payout request submitted',
      data: {
        amount: req.user!.referralEarnings,
        paypalEmail,
        status: 'pending',
        note: 'Payouts are processed within 5-7 business days',
      },
    });
  } catch (error) {
    console.error('Request payout error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to request payout',
    });
  }
});

export default router;
