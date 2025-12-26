import { prisma } from '../utils/prisma.js';
import { TIER_LIMITS, CREDIT_COSTS } from '../types/index.js';
import { createAuditLog, AUDIT_ACTIONS } from './audit.js';
import { sendLowCreditsEmail } from './email.js';

const LOW_CREDIT_THRESHOLD = 20;

interface DeductCreditsResult {
  success: boolean;
  creditsRemaining: number;
  shouldUpgrade: boolean;
  error?: string;
}

// Deduct credits from user
export const deductCredits = async (
  userId: string,
  amount: number,
  action: string,
  metadata: Record<string, unknown> = {},
  ipAddress = '',
  userAgent = ''
): Promise<DeductCreditsResult> => {
  try {
    // Use transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          credits: true,
          tier: true,
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      if (user.credits < amount) {
        return {
          success: false,
          creditsRemaining: user.credits,
          shouldUpgrade: true,
          error: `Insufficient credits. Required: ${amount}, Available: ${user.credits}`,
        };
      }

      // Deduct credits
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          credits: { decrement: amount },
          usage: { increment: amount },
        },
        select: { credits: true, usage: true },
      });

      // Create usage log
      await tx.usageLog.create({
        data: {
          userId,
          action,
          creditsUsed: amount,
          description: `Deducted ${amount} credits for ${action}`,
          metadata,
        },
      });

      // Check if low credits warning should be sent
      const shouldSendWarning =
        user.credits >= LOW_CREDIT_THRESHOLD &&
        updatedUser.credits < LOW_CREDIT_THRESHOLD;

      return {
        success: true,
        creditsRemaining: updatedUser.credits,
        shouldUpgrade: user.tier === 'free',
        shouldSendWarning,
        userEmail: user.email,
        userName: user.name,
      };
    });

    // Create audit log
    await createAuditLog({
      userId,
      action: AUDIT_ACTIONS.CREDITS_DEDUCTED,
      ipAddress,
      userAgent,
      success: result.success,
      metadata: { amount, action, ...metadata },
    });

    // Send low credit warning email if needed (async, don't wait)
    if (result.success && 'shouldSendWarning' in result && result.shouldSendWarning) {
      sendLowCreditsEmail(
        result.userEmail as string,
        (result.userName as string) || '',
        result.creditsRemaining
      ).catch((err) => console.error('Failed to send low credit email:', err));
    }

    return {
      success: result.success,
      creditsRemaining: result.creditsRemaining,
      shouldUpgrade: result.shouldUpgrade,
      error: result.error,
    };
  } catch (error) {
    console.error('Deduct credits error:', error);
    throw error;
  }
};

// Add credits to user
export const addCredits = async (
  userId: string,
  amount: number,
  reason: string,
  metadata: Record<string, unknown> = {}
): Promise<number> => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { credits: { increment: amount } },
    select: { credits: true },
  });

  await prisma.usageLog.create({
    data: {
      userId,
      action: 'credits_added',
      creditsUsed: -amount, // Negative to indicate addition
      description: reason,
      metadata,
    },
  });

  return user.credits;
};

// Reset monthly credits based on tier
export const resetMonthlyCredits = async (userId: string): Promise<number> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { tier: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const tierLimits = TIER_LIMITS[user.tier] || TIER_LIMITS.free;
  const newCredits = tierLimits.maxCreditsPerMonth;

  await prisma.user.update({
    where: { id: userId },
    data: { credits: newCredits },
  });

  await createAuditLog({
    userId,
    action: AUDIT_ACTIONS.CREDITS_RESET,
    ipAddress: 'system',
    userAgent: 'system',
    metadata: { newCredits, tier: user.tier },
  });

  return newCredits;
};

// Check if user has sufficient credits for an action
export const hasCredits = async (
  userId: string,
  action: keyof typeof CREDIT_COSTS
): Promise<{ sufficient: boolean; required: number; available: number }> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const required = CREDIT_COSTS[action];

  return {
    sufficient: user.credits >= required,
    required,
    available: user.credits,
  };
};

// Get user credit balance
export const getCreditBalance = async (userId: string): Promise<{
  credits: number;
  usage: number;
  tier: string;
  maxCredits: number;
}> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits: true, usage: true, tier: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const tierLimits = TIER_LIMITS[user.tier] || TIER_LIMITS.free;

  return {
    credits: user.credits,
    usage: user.usage,
    tier: user.tier,
    maxCredits: tierLimits.maxCreditsPerMonth,
  };
};

// Get usage history
export const getUsageHistory = async (
  userId: string,
  options: { limit?: number; offset?: number } = {}
) => {
  const { limit = 50, offset = 0 } = options;

  const [logs, total] = await Promise.all([
    prisma.usageLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.usageLog.count({ where: { userId } }),
  ]);

  return { logs, total, limit, offset };
};
