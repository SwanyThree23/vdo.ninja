/**
 * SwanyThree Pro LIVE - Stripe Webhook Handler
 */

import { Router } from 'express';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const webhookRouter = Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16'
});

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Raw body parser for Stripe webhooks
webhookRouter.post('/stripe',
  (req, res, next) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      req.rawBody = data;
      next();
    });
  },
  async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).json({ error: 'Invalid signature' });
    }

    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await handleCheckoutComplete(event.data.object);
          break;

        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await handleSubscriptionUpdate(event.data.object);
          break;

        case 'customer.subscription.deleted':
          await handleSubscriptionDeleted(event.data.object);
          break;

        case 'invoice.paid':
          await handleInvoicePaid(event.data.object);
          break;

        case 'invoice.payment_failed':
          await handlePaymentFailed(event.data.object);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (err) {
      console.error('Webhook handler error:', err);
      res.status(500).json({ error: 'Webhook handler failed' });
    }
  }
);

async function handleCheckoutComplete(session) {
  const { customer, subscription, metadata } = session;
  const { user_id, plan } = metadata;

  if (!user_id || !subscription) return;

  const tier = plan.startsWith('enterprise') ? 'enterprise' : 'pro';

  await supabase
    .from('users')
    .update({
      stripe_customer_id: customer,
      stripe_subscription_id: subscription,
      subscription_tier: tier
    })
    .eq('id', user_id);

  const stripeSubscription = await stripe.subscriptions.retrieve(subscription);

  await supabase.from('subscriptions').insert({
    user_id,
    plan,
    stripe_subscription_id: subscription,
    stripe_price_id: stripeSubscription.items.data[0].price.id,
    status: 'active',
    current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
    current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString()
  });

  await supabase.from('notifications').insert({
    user_id,
    type: 'subscription',
    title: 'Welcome to ' + tier.charAt(0).toUpperCase() + tier.slice(1) + '!',
    message: `Your ${plan.replace('_', ' ')} subscription is now active.`
  });
}

async function handleSubscriptionUpdate(subscription) {
  const { id, status, current_period_start, current_period_end, cancel_at_period_end } = subscription;

  const { data: existingSub } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', id)
    .single();

  if (!existingSub) return;

  await supabase
    .from('subscriptions')
    .update({
      status,
      current_period_start: new Date(current_period_start * 1000).toISOString(),
      current_period_end: new Date(current_period_end * 1000).toISOString(),
      cancel_at_period_end
    })
    .eq('stripe_subscription_id', id);

  if (status === 'past_due') {
    await supabase.from('notifications').insert({
      user_id: existingSub.user_id,
      type: 'billing',
      title: 'Payment Issue',
      message: 'There was an issue with your subscription payment. Please update your payment method.'
    });
  }
}

async function handleSubscriptionDeleted(subscription) {
  const { id } = subscription;

  const { data: existingSub } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', id)
    .single();

  if (!existingSub) return;

  await supabase
    .from('subscriptions')
    .update({ status: 'canceled' })
    .eq('stripe_subscription_id', id);

  await supabase
    .from('users')
    .update({
      subscription_tier: 'free',
      stripe_subscription_id: null
    })
    .eq('id', existingSub.user_id);

  await supabase.from('notifications').insert({
    user_id: existingSub.user_id,
    type: 'subscription',
    title: 'Subscription Ended',
    message: 'Your subscription has ended. You can resubscribe anytime to regain access to premium features.'
  });
}

async function handleInvoicePaid(invoice) {
  const { customer, subscription, amount_paid, id } = invoice;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customer)
    .single();

  if (!user) return;

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('stripe_subscription_id', subscription)
    .single();

  await supabase.from('payments').insert({
    user_id: user.id,
    subscription_id: sub?.id,
    stripe_payment_id: id,
    amount: amount_paid,
    status: 'succeeded'
  });
}

async function handlePaymentFailed(invoice) {
  const { customer, amount_due, id } = invoice;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customer)
    .single();

  if (!user) return;

  await supabase.from('payments').insert({
    user_id: user.id,
    stripe_payment_id: id,
    amount: amount_due,
    status: 'failed'
  });

  await supabase.from('notifications').insert({
    user_id: user.id,
    type: 'billing',
    title: 'Payment Failed',
    message: 'Your subscription payment failed. Please update your payment method to avoid service interruption.'
  });
}
