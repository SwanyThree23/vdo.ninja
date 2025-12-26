import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { AuthenticatedRequest, CREDIT_PACKAGES } from '../types/index.js';
import { createCreditPurchaseCheckout } from '../services/stripe.js';
import { creditPurchaseSchema } from '../utils/validation.js';
import { prisma } from '../utils/prisma.js';

const router = Router();

router.use(authenticate);

// Get available credit packages
router.get('/packages', (_req, res: Response) => {
  const packages = Object.entries(CREDIT_PACKAGES).map(([id, pkg]) => ({
    id,
    credits: pkg.credits,
    price: pkg.price,
    pricePerCredit: (pkg.price / pkg.credits).toFixed(3),
  }));

  res.json({
    success: true,
    data: { packages },
  });
});

// Purchase credits
router.post('/purchase-credits', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { package: packageId } = creditPurchaseSchema.parse(req.body);

    const creditPackage = CREDIT_PACKAGES[packageId];
    if (!creditPackage) {
      return res.status(400).json({
        error: 'Invalid package',
        message: 'Please select a valid credit package',
      });
    }

    const { sessionId, url } = await createCreditPurchaseCheckout(
      req.user!.id,
      packageId
    );

    res.json({
      success: true,
      data: {
        sessionId,
        url,
        package: {
          id: packageId,
          credits: creditPackage.credits,
          price: creditPackage.price,
        },
      },
    });
  } catch (error) {
    console.error('Purchase credits error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to initiate credit purchase',
    });
  }
});

// Get purchase history
router.get('/history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    const [purchases, total] = await Promise.all([
      prisma.creditPurchase.findMany({
        where: { userId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: offset,
      }),
      prisma.creditPurchase.count({
        where: { userId: req.user!.id },
      }),
    ]);

    res.json({
      success: true,
      data: {
        purchases,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('Get purchase history error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch purchase history',
    });
  }
});

// Get invoices (from Stripe)
router.get('/invoices', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user!.stripeCustomerId) {
      return res.json({
        success: true,
        data: { invoices: [] },
      });
    }

    // Note: In production, fetch from Stripe API
    // For now, return empty array
    res.json({
      success: true,
      data: {
        invoices: [],
        message: 'Stripe integration required for full invoice history',
      },
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch invoices',
    });
  }
});

export default router;
