import { prisma } from '../utils/prisma.js';

export interface AuditLogData {
  userId?: string;
  action: string;
  ipAddress: string;
  userAgent: string;
  success?: boolean;
  metadata?: Record<string, unknown>;
}

// Audit action types
export const AUDIT_ACTIONS = {
  // Auth events
  SIGNUP: 'signup',
  LOGIN: 'login',
  LOGIN_FAILED: 'login_failed',
  LOGOUT: 'logout',
  PASSWORD_CHANGE: 'password_change',
  PASSWORD_RESET_REQUEST: 'password_reset_request',
  PASSWORD_RESET: 'password_reset',
  ACCOUNT_LOCKED: 'account_locked',
  ACCOUNT_UNLOCKED: 'account_unlocked',
  TOKEN_REFRESH: 'token_refresh',

  // Subscription events
  SUBSCRIPTION_CREATED: 'subscription_created',
  SUBSCRIPTION_UPGRADED: 'subscription_upgraded',
  SUBSCRIPTION_DOWNGRADED: 'subscription_downgraded',
  SUBSCRIPTION_CANCELLED: 'subscription_cancelled',
  SUBSCRIPTION_RENEWED: 'subscription_renewed',

  // Credit events
  CREDITS_PURCHASED: 'credits_purchased',
  CREDITS_DEDUCTED: 'credits_deducted',
  CREDITS_REFUNDED: 'credits_refunded',
  CREDITS_RESET: 'credits_reset',

  // Usage events
  VIDEO_GENERATED: 'video_generated',
  CODE_GENERATED: 'code_generated',
  PROMPT_OPTIMIZED: 'prompt_optimized',
  CONTENT_CREATED: 'content_created',

  // Referral events
  REFERRAL_CODE_CREATED: 'referral_code_created',
  REFERRAL_CLICK: 'referral_click',
  REFERRAL_CONVERSION: 'referral_conversion',
  REFERRAL_PAYOUT: 'referral_payout',

  // Account events
  PROFILE_UPDATED: 'profile_updated',
  EMAIL_CHANGED: 'email_changed',
  ACCOUNT_DELETED: 'account_deleted',
} as const;

// Create audit log entry
export const createAuditLog = async (data: AuditLogData): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        success: data.success ?? true,
        metadata: data.metadata || {},
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw - audit logging should not break main functionality
  }
};

// Get audit logs for a user
export const getUserAuditLogs = async (
  userId: string,
  options: {
    limit?: number;
    offset?: number;
    action?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}
) => {
  const { limit = 50, offset = 0, action, startDate, endDate } = options;

  const where: Record<string, unknown> = { userId };

  if (action) {
    where.action = action;
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      (where.createdAt as Record<string, Date>).gte = startDate;
    }
    if (endDate) {
      (where.createdAt as Record<string, Date>).lte = endDate;
    }
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    logs,
    total,
    limit,
    offset,
  };
};

// Get system-wide audit logs (admin only)
export const getSystemAuditLogs = async (
  options: {
    limit?: number;
    offset?: number;
    action?: string;
    userId?: string;
    success?: boolean;
    startDate?: Date;
    endDate?: Date;
  } = {}
) => {
  const {
    limit = 100,
    offset = 0,
    action,
    userId,
    success,
    startDate,
    endDate,
  } = options;

  const where: Record<string, unknown> = {};

  if (action) where.action = action;
  if (userId) where.userId = userId;
  if (success !== undefined) where.success = success;

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      (where.createdAt as Record<string, Date>).gte = startDate;
    }
    if (endDate) {
      (where.createdAt as Record<string, Date>).lte = endDate;
    }
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: {
          select: { email: true, name: true },
        },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    logs,
    total,
    limit,
    offset,
  };
};
