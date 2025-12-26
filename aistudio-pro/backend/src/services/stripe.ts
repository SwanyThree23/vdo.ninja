import Stripe from 'stripe';
import { prisma } from '../utils/prisma.js';
import { SUBSCRIPTION_PLANS, CREDIT_PACKAGES, TIER_LIMITS, REFERRAL_COMMISSION_RATE } from '../types/index.js';
import { createAuditLog, AUDIT_ACTIONS } from './audit.js';
import { sendSubscriptionEmail, sendCreditsPurchasedEmail, sendReferralCommissionEmail } from './email.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Create Stripe customer
export const createStripeCustomer = async (
  userId: string,
  email: string,
  name?: string
): Promise<string> => {
  const customer = await stripe.customers.create({
    email,
    name: name || undefined,
    metadata: { userId },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
};

// Get or create Stripe customer
export const getOrCreateStripeCustomer = async (
  userId: string
): Promise<string> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true, email: true, name: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  return createStripeCustomer(userId, user.email, user.name || undefined);
};

// Create subscription checkout session
export const createSubscriptionCheckout = async (
  userId: string,
  tier: 'pro' | 'enterprise',
  isAnnual = false
): Promise<{ sessionId: string; url: string }> => {
  const customerId = await getOrCreateStripeCustomer(userId);
  const plan = SUBSCRIPTION_PLANS[tier];

  if (!plan) {
    throw new Error('Invalid subscription tier');
  }

  const priceId = isAnnual
    ? plan.annual.stripePriceId
    : plan.monthly.stripePriceId;

  if (!priceId) {
    throw new Error('Stripe price not configured');
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: `${FRONTEND_URL}/dashboard?subscription=success`,
    cancel_url: `${FRONTEND_URL}/pricing?subscription=cancelled`,
    metadata: {
      userId,
      tier,
      isAnnual: isAnnual.toString(),
    },
  });

  return {
    sessionId: session.id,
    url: session.url || '',
  };
};

// Create credit purchase checkout session
export const createCreditPurchaseCheckout = async (
  userId: string,
  packageId: string
): Promise<{ sessionId: string; url: string }> => {
  const customerId = await getOrCreateStripeCustomer(userId);
  const creditPackage = CREDIT_PACKAGES[packageId];

  if (!creditPackage) {
    throw new Error('Invalid credit package');
  }

  if (!creditPackage.stripePriceId) {
    throw new Error('Stripe price not configured');
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [
      {
        price: creditPackage.stripePriceId,
        quantity: 1,
      },
    ],
    success_url: `${FRONTEND_URL}/dashboard?credits=success`,
    cancel_url: `${FRONTEND_URL}/upgrade?credits=cancelled`,
    metadata: {
      userId,
      packageId,
      credits: creditPackage.credits.toString(),
    },
  });

  return {
    sessionId: session.id,
    url: session.url || '',
  };
};

// Cancel subscription
export const cancelSubscription = async (
  userId: string
): Promise<{ success: boolean }> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeSubscriptionId: true },
  });

  if (!user?.stripeSubscriptionId) {
    throw new Error('No active subscription');
  }

  await stripe.subscriptions.update(user.stripeSubscriptionId, {
    cancel_at_period_end: true,
  });

  await createAuditLog({
    userId,
    action: AUDIT_ACTIONS.SUBSCRIPTION_CANCELLED,
    ipAddress: 'api',
    userAgent: 'api',
    metadata: { subscriptionId: user.stripeSubscriptionId },
  });

  return { success: true };
};

// Handle Stripe webhook events
export const handleWebhookEvent = async (
  event: Stripe.Event
): Promise<void> => {
  // Log webhook event
  await prisma.webhookEvent.create({
    data: {
      stripeEventId: event.id,
      type: event.type,
      payload: event.data.object as object,
    },
  });

  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;

    case 'invoice.payment_succeeded':
      await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
      break;

    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;

    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;

    default:
      console.log(`Unhandled webhook event: ${event.type}`);
  }

  // Mark event as processed
  await prisma.webhookEvent.update({
    where: { stripeEventId: event.id },
    data: { processed: true, processedAt: new Date() },
  });
};

// Handle checkout.session.completed
const handleCheckoutCompleted = async (
  session: Stripe.Checkout.Session
): Promise<void> => {
  const userId = session.metadata?.userId;
  if (!userId) return;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, referredBy: true },
  });

  if (!user) return;

  // Handle subscription checkout
  if (session.mode === 'subscription' && session.metadata?.tier) {
    const tier = session.metadata.tier as 'pro' | 'enterprise';
    const tierLimits = TIER_LIMITS[tier];

    await prisma.user.update({
      where: { id: userId },
      data: {
        tier,
        credits: tierLimits.maxCreditsPerMonth,
        stripeSubscriptionId: session.subscription as string,
      },
    });

    await createAuditLog({
      userId,
      action: AUDIT_ACTIONS.SUBSCRIPTION_CREATED,
      ipAddress: 'stripe_webhook',
      userAgent: 'stripe_webhook',
      metadata: { tier, sessionId: session.id },
    });

    // Send subscription confirmation email
    const price = SUBSCRIPTION_PLANS[tier]?.monthly.price || 0;
    await sendSubscriptionEmail(user.email, user.name || '', tier, price);

    // Handle referral commission
    if (user.referredBy) {
      await processReferralCommission(user.referredBy, tier);
    }
  }

  // Handle credit purchase checkout
  if (session.mode === 'payment' && session.metadata?.credits) {
    const credits = parseInt(session.metadata.credits, 10);
    const packageId = session.metadata.packageId;
    const price = CREDIT_PACKAGES[packageId]?.price || 0;

    await prisma.user.update({
      where: { id: userId },
      data: { credits: { increment: credits } },
    });

    await prisma.creditPurchase.create({
      data: {
        userId,
        stripePaymentId: session.payment_intent as string,
        amount: credits,
        price,
        status: 'completed',
      },
    });

    await createAuditLog({
      userId,
      action: AUDIT_ACTIONS.CREDITS_PURCHASED,
      ipAddress: 'stripe_webhook',
      userAgent: 'stripe_webhook',
      metadata: { credits, price, sessionId: session.id },
    });

    await sendCreditsPurchasedEmail(user.email, user.name || '', credits, price);
  }
};

// Handle invoice.payment_succeeded (subscription renewal)
const handleInvoicePaymentSucceeded = async (
  invoice: Stripe.Invoice
): Promise<void> => {
  if (!invoice.subscription) return;

  const subscription = await stripe.subscriptions.retrieve(
    invoice.subscription as string
  );

  const user = await prisma.user.findFirst({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!user) return;

  // Reset monthly credits
  const tierLimits = TIER_LIMITS[user.tier] || TIER_LIMITS.free;

  await prisma.user.update({
    where: { id: user.id },
    data: { credits: tierLimits.maxCreditsPerMonth },
  });

  await createAuditLog({
    userId: user.id,
    action: AUDIT_ACTIONS.SUBSCRIPTION_RENEWED,
    ipAddress: 'stripe_webhook',
    userAgent: 'stripe_webhook',
    metadata: { tier: user.tier, credits: tierLimits.maxCreditsPerMonth },
  });
};

// Handle customer.subscription.deleted
const handleSubscriptionDeleted = async (
  subscription: Stripe.Subscription
): Promise<void> => {
  const user = await prisma.user.findFirst({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!user) return;

  // Downgrade to free tier
  await prisma.user.update({
    where: { id: user.id },
    data: {
      tier: 'free',
      credits: TIER_LIMITS.free.maxCreditsPerMonth,
      stripeSubscriptionId: null,
    },
  });

  await createAuditLog({
    userId: user.id,
    action: AUDIT_ACTIONS.SUBSCRIPTION_DOWNGRADED,
    ipAddress: 'stripe_webhook',
    userAgent: 'stripe_webhook',
    metadata: { previousTier: user.tier, newTier: 'free' },
  });
};

// Handle customer.subscription.updated
const handleSubscriptionUpdated = async (
  subscription: Stripe.Subscription
): Promise<void> => {
  await prisma.subscription.upsert({
    where: { stripeSubscriptionId: subscription.id },
    create: {
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: subscription.customer as string,
      tier: subscription.metadata.tier || 'pro',
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
    update: {
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });
};

// Process referral commission
const processReferralCommission = async (
  referralCode: string,
  tier: 'pro' | 'enterprise'
): Promise<void> => {
  const referral = await prisma.referral.findUnique({
    where: { code: referralCode },
    include: { user: true },
  });

  if (!referral) return;

  const plan = SUBSCRIPTION_PLANS[tier];
  const commission = plan.monthly.price * REFERRAL_COMMISSION_RATE;

  await prisma.$transaction([
    prisma.referral.update({
      where: { id: referral.id },
      data: {
        conversions: { increment: 1 },
        earnings: { increment: commission },
      },
    }),
    prisma.user.update({
      where: { id: referral.userId },
      data: { referralEarnings: { increment: commission } },
    }),
  ]);

  await createAuditLog({
    userId: referral.userId,
    action: AUDIT_ACTIONS.REFERRAL_CONVERSION,
    ipAddress: 'system',
    userAgent: 'system',
    metadata: { commission, tier, referralCode },
  });

  // Send commission notification email
  const totalEarnings = referral.earnings + commission;
  await sendReferralCommissionEmail(
    referral.user.email,
    referral.user.name || '',
    commission,
    totalEarnings
  );
};

// Verify webhook signature
export const verifyWebhookSignature = (
  payload: Buffer,
  signature: string
): Stripe.Event => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error('Stripe webhook secret not configured');
  }

  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
};
