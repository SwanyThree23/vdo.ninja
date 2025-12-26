import { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string | null;
  tier: 'free' | 'pro' | 'enterprise';
  credits: number;
  usage: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  referralCode: string | null;
  referralEarnings: number;
  lastActive: Date;
  createdAt: Date;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export interface TierLimits {
  maxCreditsPerMonth: number;
  maxVideos: number;
  maxProjects: number;
  rateLimit: number; // requests per minute
  apiAccess: boolean;
  prioritySupport: boolean;
  dedicatedSupport: boolean;
  sla: boolean;
  whiteLabel: boolean;
}

export const TIER_LIMITS: Record<string, TierLimits> = {
  free: {
    maxCreditsPerMonth: 100,
    maxVideos: 5,
    maxProjects: 3,
    rateLimit: 10,
    apiAccess: false,
    prioritySupport: false,
    dedicatedSupport: false,
    sla: false,
    whiteLabel: false,
  },
  pro: {
    maxCreditsPerMonth: 5000,
    maxVideos: -1, // unlimited
    maxProjects: -1,
    rateLimit: 100,
    apiAccess: true,
    prioritySupport: true,
    dedicatedSupport: false,
    sla: false,
    whiteLabel: false,
  },
  enterprise: {
    maxCreditsPerMonth: 50000,
    maxVideos: -1,
    maxProjects: -1,
    rateLimit: 1000,
    apiAccess: true,
    prioritySupport: true,
    dedicatedSupport: true,
    sla: true,
    whiteLabel: true,
  },
};

export interface CreditPackage {
  credits: number;
  price: number;
  stripePriceId: string;
}

export const CREDIT_PACKAGES: Record<string, CreditPackage> = {
  '100': {
    credits: 100,
    price: 9,
    stripePriceId: process.env.STRIPE_PRICE_CREDITS_100 || '',
  },
  '500': {
    credits: 500,
    price: 39,
    stripePriceId: process.env.STRIPE_PRICE_CREDITS_500 || '',
  },
  '1000': {
    credits: 1000,
    price: 69,
    stripePriceId: process.env.STRIPE_PRICE_CREDITS_1000 || '',
  },
};

export interface SubscriptionPlan {
  tier: 'pro' | 'enterprise';
  monthly: {
    price: number;
    stripePriceId: string;
  };
  annual: {
    price: number;
    stripePriceId: string;
    discount: number;
  };
}

export const SUBSCRIPTION_PLANS: Record<string, SubscriptionPlan> = {
  pro: {
    tier: 'pro',
    monthly: {
      price: 29,
      stripePriceId: process.env.STRIPE_PRICE_PRO_MONTHLY || '',
    },
    annual: {
      price: 244, // 30% off annual
      stripePriceId: process.env.STRIPE_PRICE_PRO_ANNUAL || '',
      discount: 30,
    },
  },
  enterprise: {
    tier: 'enterprise',
    monthly: {
      price: 299,
      stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || '',
    },
    annual: {
      price: 2512, // 30% off annual
      stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE_ANNUAL || '',
      discount: 30,
    },
  },
};

export interface CreditCosts {
  videoGeneration: number;
  codeGeneration: number;
  promptOptimization: number;
  contentCreation: number;
}

export const CREDIT_COSTS: CreditCosts = {
  videoGeneration: 10,
  codeGeneration: 5,
  promptOptimization: 2,
  contentCreation: 3,
};

export const REFERRAL_COMMISSION_RATE = 0.3; // 30%

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
