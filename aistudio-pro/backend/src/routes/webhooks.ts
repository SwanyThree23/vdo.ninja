import { Router, Request, Response } from 'express';
import { verifyWebhookSignature, handleWebhookEvent } from '../services/stripe.js';

const router = Router();

// Stripe webhook handler
router.post('/stripe', async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'] as string;

  if (!signature) {
    return res.status(400).json({
      error: 'Missing signature',
      message: 'Stripe signature header is required',
    });
  }

  try {
    // Verify webhook signature
    const event = verifyWebhookSignature(req.body, signature);

    // Handle the event
    await handleWebhookEvent(event);

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);

    if (error instanceof Error && error.message.includes('signature')) {
      return res.status(400).json({
        error: 'Invalid signature',
        message: 'Webhook signature verification failed',
      });
    }

    res.status(500).json({
      error: 'Webhook processing failed',
      message: 'An error occurred while processing the webhook',
    });
  }
});

// Health check for webhooks
router.get('/health', (_req, res: Response) => {
  res.json({
    status: 'ok',
    service: 'webhooks',
    timestamp: new Date().toISOString(),
  });
});

export default router;
