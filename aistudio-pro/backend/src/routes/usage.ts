import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { tierRateLimiter } from '../middleware/rateLimiter.js';
import { AuthenticatedRequest, TIER_LIMITS } from '../types/index.js';
import {
  deductCredits,
  getCreditBalance,
  getUsageHistory,
} from '../services/credits.js';
import { paginationSchema } from '../utils/validation.js';
import { prisma } from '../utils/prisma.js';

const router = Router();

// Apply authentication and tier-based rate limiting
router.use(authenticate);
router.use(tierRateLimiter);

// Get current credit balance
router.get('/balance', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const balance = await getCreditBalance(req.user!.id);

    res.json({
      success: true,
      data: balance,
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch credit balance',
    });
  }
});

// Deduct credits
router.post('/deduct', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { amount, action, metadata } = req.body;

    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        error: 'Invalid amount',
        message: 'Amount must be a positive number',
      });
    }

    if (!action || typeof action !== 'string') {
      return res.status(400).json({
        error: 'Invalid action',
        message: 'Action is required',
      });
    }

    const result = await deductCredits(
      req.user!.id,
      amount,
      action,
      metadata || {},
      req.ip || '',
      req.headers['user-agent'] || ''
    );

    if (!result.success) {
      return res.status(403).json({
        error: 'Insufficient credits',
        message: result.error,
        shouldUpgrade: result.shouldUpgrade,
        creditsRemaining: result.creditsRemaining,
      });
    }

    res.json({
      success: true,
      data: {
        creditsRemaining: result.creditsRemaining,
        creditsDeducted: amount,
      },
    });
  } catch (error) {
    console.error('Deduct credits error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to deduct credits',
    });
  }
});

// Get usage history
router.get('/history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page, limit } = paginationSchema.parse(req.query);
    const offset = (page - 1) * limit;

    const history = await getUsageHistory(req.user!.id, { limit, offset });

    res.json({
      success: true,
      data: {
        logs: history.logs,
        pagination: {
          page,
          limit,
          total: history.total,
          totalPages: Math.ceil(history.total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get usage history error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch usage history',
    });
  }
});

// Get usage summary
router.get('/summary', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { period } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    // Get usage breakdown by action
    const usageByAction = await prisma.usageLog.groupBy({
      by: ['action'],
      where: {
        userId: req.user!.id,
        createdAt: { gte: startDate },
      },
      _sum: { creditsUsed: true },
      _count: true,
    });

    // Get total usage
    const totalUsage = await prisma.usageLog.aggregate({
      where: {
        userId: req.user!.id,
        createdAt: { gte: startDate },
      },
      _sum: { creditsUsed: true },
      _count: true,
    });

    // Get daily usage for chart
    const dailyUsage = await prisma.$queryRaw<
      Array<{ date: Date; credits: number; count: number }>
    >`
      SELECT
        DATE(created_at) as date,
        SUM(credits_used) as credits,
        COUNT(*) as count
      FROM usage_logs
      WHERE user_id = ${req.user!.id}
        AND created_at >= ${startDate}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    const tierLimits = TIER_LIMITS[req.user!.tier] || TIER_LIMITS.free;

    res.json({
      success: true,
      data: {
        period: period || 'month',
        startDate,
        endDate: now,
        total: {
          credits: totalUsage._sum.creditsUsed || 0,
          operations: totalUsage._count,
        },
        byAction: usageByAction.map((item) => ({
          action: item.action,
          credits: item._sum.creditsUsed || 0,
          count: item._count,
        })),
        dailyUsage,
        limits: {
          maxCredits: tierLimits.maxCreditsPerMonth,
          currentCredits: req.user!.credits,
          percentUsed:
            ((tierLimits.maxCreditsPerMonth - req.user!.credits) /
              tierLimits.maxCreditsPerMonth) *
            100,
        },
      },
    });
  } catch (error) {
    console.error('Get usage summary error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch usage summary',
    });
  }
});

export default router;
