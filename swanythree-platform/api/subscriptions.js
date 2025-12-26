/**
 * SwanyThree Pro LIVE - Subscriptions API Routes
 * Stripe integration for subscription management
 */

import { Router } from 'express';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { authMiddleware } from '../services/auth.js';

export const subscriptionRouter = Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16'
});

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Price IDs from Stripe
const PRICE_IDS = {
  pro_monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
  pro_yearly: process.env.STRIPE_PRO_YEARLY_PRICE_ID,
  enterprise_monthly: process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID,
  enterprise_yearly: process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID
};

const PLAN_FEATURES = {
  free: {
    name: 'Free',
    maxQuality: '1080p',
    maxStorage: 5,
    analytics: 'basic',
    support: 'community',
    customBranding: false,
    multistream: false,
    priority: false
  },
  pro: {
    name: 'Pro',
    maxQuality: '1440p',
    maxStorage: 100,
    analytics: 'advanced',
    support: 'priority',
    customBranding: true,
    multistream: true,
    priority: true
  },
  enterprise: {
    name: 'Enterprise',
    maxQuality: '4k',
    maxStorage: 1000,
    analytics: 'full',
    support: 'dedicated',
    customBranding: true,
    multistream: true,
    priority: true,
    sla: true,
    apiAccess: true
  }
};

// Get plans
subscriptionRouter.get('/plans', (req, res) => {
  res.json({
    plans: [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        features: PLAN_FEATURES.free
      },
      {
        id: 'pro_monthly',
        name: 'Pro Monthly',
        price: 19.99,
        interval: 'month',
        features: PLAN_FEATURES.pro
      },
      {
        id: 'pro_yearly',
        name: 'Pro Yearly',
        price: 199.99,
        interval: 'year',
        savings: '17%',
        features: PLAN_FEATURES.pro
      },
      {
        id: 'enterprise_monthly',
        name: 'Enterprise Monthly',
        price: 99.99,
        interval: 'month',
        features: PLAN_FEATURES.enterprise
      },
      {
        id: 'enterprise_yearly',
        name: 'Enterprise Yearly',
        price: 999.99,
        interval: 'year',
        savings: '17%',
        features: PLAN_FEATURES.enterprise
      }
    ]
  });
});

// Get current subscription
subscriptionRouter.get('/current', authMiddleware(), async (req, res) => {
  try {
    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    const tier = subscription
      ? subscription.plan.startsWith('enterprise') ? 'enterprise' : 'pro'
      : 'free';

    res.json({
      subscription,
      tier,
      features: PLAN_FEATURES[tier]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create checkout session
subscriptionRouter.post('/checkout', authMiddleware(), async (req, res) => {
  try {
    const { plan } = req.body;

    if (!PRICE_IDS[plan]) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    let customerId = req.user.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        metadata: {
          user_id: req.user.id
        }
      });

      customerId = customer.id;

      await supabase
        .from('users')
        .update({ stripe_customer_id: customerId })
        .eq('id', req.user.id);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: PRICE_IDS[plan],
          quantity: 1
        }
      ],
      mode: 'subscription',
      success_url: `${process.env.APP_URL}/dashboard?subscription=success`,
      cancel_url: `${process.env.APP_URL}/pricing?subscription=canceled`,
      metadata: {
        user_id: req.user.id,
        plan
      }
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create customer portal session
subscriptionRouter.post('/portal', authMiddleware(), async (req, res) => {
  try {
    if (!req.user.stripe_customer_id) {
      return res.status(400).json({ error: 'No subscription found' });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: req.user.stripe_customer_id,
      return_url: `${process.env.APP_URL}/dashboard`
    });

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel subscription
subscriptionRouter.post('/cancel', authMiddleware(), async (req, res) => {
  try {
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_subscription_id')
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .single();

    if (!subscription) {
      return res.status(400).json({ error: 'No active subscription' });
    }

    await stripe.subscriptions.update(subscription.stripe_subscription_id, {
      cancel_at_period_end: true
    });

    await supabase
      .from('subscriptions')
      .update({ cancel_at_period_end: true })
      .eq('user_id', req.user.id)
      .eq('status', 'active');

    res.json({ message: 'Subscription will be canceled at period end' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reactivate subscription
subscriptionRouter.post('/reactivate', authMiddleware(), async (req, res) => {
  try {
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_subscription_id')
      .eq('user_id', req.user.id)
      .eq('cancel_at_period_end', true)
      .single();

    if (!subscription) {
      return res.status(400).json({ error: 'No subscription to reactivate' });
    }

    await stripe.subscriptions.update(subscription.stripe_subscription_id, {
      cancel_at_period_end: false
    });

    await supabase
      .from('subscriptions')
      .update({ cancel_at_period_end: false })
      .eq('user_id', req.user.id);

    res.json({ message: 'Subscription reactivated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get payment history
subscriptionRouter.get('/payments', authMiddleware(), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;

    res.json({ payments: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get invoices from Stripe
subscriptionRouter.get('/invoices', authMiddleware(), async (req, res) => {
  try {
    if (!req.user.stripe_customer_id) {
      return res.json({ invoices: [] });
    }

    const invoices = await stripe.invoices.list({
      customer: req.user.stripe_customer_id,
      limit: 10
    });

    res.json({
      invoices: invoices.data.map(inv => ({
        id: inv.id,
        number: inv.number,
        amount: inv.amount_paid,
        status: inv.status,
        created: inv.created,
        pdf: inv.invoice_pdf
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
