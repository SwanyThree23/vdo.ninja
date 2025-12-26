import { Router, Response } from 'express';
import { authenticate, requireTier } from '../middleware/auth.js';
import { AuthenticatedRequest } from '../types/index.js';
import { prisma } from '../utils/prisma.js';

const router = Router();

router.use(authenticate);

// Get user dashboard analytics
router.get('/dashboard', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get various metrics in parallel
    const [
      videoCount,
      projectCount,
      recentUsage,
      totalCreditsUsed,
      weeklyActivity,
    ] = await Promise.all([
      // Total videos
      prisma.video.count({ where: { userId } }),

      // Total projects
      prisma.project.count({ where: { userId } }),

      // Recent usage (last 30 days)
      prisma.usageLog.aggregate({
        where: {
          userId,
          createdAt: { gte: thirtyDaysAgo },
        },
        _sum: { creditsUsed: true },
        _count: true,
      }),

      // Total credits ever used
      prisma.usageLog.aggregate({
        where: { userId },
        _sum: { creditsUsed: true },
      }),

      // Weekly activity
      prisma.usageLog.groupBy({
        by: ['action'],
        where: {
          userId,
          createdAt: { gte: sevenDaysAgo },
        },
        _count: true,
        _sum: { creditsUsed: true },
      }),
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          videoCount,
          projectCount,
          totalCreditsUsed: totalCreditsUsed._sum.creditsUsed || 0,
          currentCredits: req.user!.credits,
          tier: req.user!.tier,
        },
        recentActivity: {
          creditsUsed: recentUsage._sum.creditsUsed || 0,
          operationCount: recentUsage._count,
          period: '30 days',
        },
        weeklyBreakdown: weeklyActivity.map((item) => ({
          action: item.action,
          count: item._count,
          creditsUsed: item._sum.creditsUsed || 0,
        })),
        referrals: {
          earnings: req.user!.referralEarnings,
          code: req.user!.referralCode,
        },
      },
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch dashboard analytics',
    });
  }
});

// Get revenue analytics (admin/enterprise only - mock for demo)
router.get(
  '/revenue',
  requireTier('enterprise'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // In production, this would calculate actual revenue from Stripe data
      // Mock data for demonstration
      const mockRevenue = {
        mrr: 12500,
        arr: 150000,
        growth: {
          mrrGrowth: 15.5,
          newSubscribers: 42,
          churn: 3.2,
        },
        breakdown: {
          pro: { subscribers: 350, revenue: 10150 },
          enterprise: { subscribers: 8, revenue: 2392 },
        },
        credits: {
          purchased: 8500,
          revenue: 680,
        },
        period: 'current_month',
      };

      res.json({
        success: true,
        data: mockRevenue,
        note: 'This is demo data. Production would integrate with Stripe.',
      });
    } catch (error) {
      console.error('Revenue analytics error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch revenue analytics',
      });
    }
  }
);

// Get usage trends
router.get('/trends', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { days = '30' } = req.query;
    const daysNum = parseInt(days as string, 10);
    const startDate = new Date(
      Date.now() - daysNum * 24 * 60 * 60 * 1000
    );

    // Daily usage trend
    const dailyTrend = await prisma.$queryRaw<
      Array<{ date: Date; credits: number; operations: number }>
    >`
      SELECT
        DATE(created_at) as date,
        COALESCE(SUM(credits_used), 0) as credits,
        COUNT(*) as operations
      FROM usage_logs
      WHERE user_id = ${userId}
        AND created_at >= ${startDate}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    // Action distribution
    const actionDistribution = await prisma.usageLog.groupBy({
      by: ['action'],
      where: {
        userId,
        createdAt: { gte: startDate },
      },
      _count: true,
      _sum: { creditsUsed: true },
    });

    // Peak usage hours (last 7 days)
    const hourlyPattern = await prisma.$queryRaw<
      Array<{ hour: number; count: number }>
    >`
      SELECT
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as count
      FROM usage_logs
      WHERE user_id = ${userId}
        AND created_at >= ${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)}
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour ASC
    `;

    res.json({
      success: true,
      data: {
        period: { days: daysNum, startDate, endDate: new Date() },
        dailyTrend,
        actionDistribution: actionDistribution.map((item) => ({
          action: item.action,
          count: item._count,
          credits: item._sum.creditsUsed || 0,
          percentage: 0, // Calculate in frontend
        })),
        hourlyPattern,
      },
    });
  } catch (error) {
    console.error('Usage trends error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch usage trends',
    });
  }
});

export default router;
