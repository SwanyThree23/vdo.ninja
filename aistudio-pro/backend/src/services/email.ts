import sgMail from '@sendgrid/mail';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@aistudio.pro';
const FROM_NAME = process.env.SENDGRID_FROM_NAME || 'AI Studio Pro';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// Send email
export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  if (!process.env.SENDGRID_API_KEY) {
    console.log('SendGrid not configured, skipping email:', options.subject);
    return false;
  }

  try {
    await sgMail.send({
      to: options.to,
      from: {
        email: FROM_EMAIL,
        name: FROM_NAME,
      },
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, ''),
    });
    return true;
  } catch (error) {
    console.error('Email send error:', error);
    return false;
  }
};

// Welcome email
export const sendWelcomeEmail = async (
  to: string,
  name: string
): Promise<boolean> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; }
        .content { padding: 30px; background: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to AI Studio Pro!</h1>
        </div>
        <div class="content">
          <p>Hi ${name || 'there'},</p>
          <p>Welcome to AI Studio Pro! We're excited to have you on board.</p>
          <p>You now have access to:</p>
          <ul>
            <li>100 free credits to get started</li>
            <li>AI-powered video generation</li>
            <li>Code generation and optimization</li>
            <li>Content creation tools</li>
          </ul>
          <p>Ready to get started?</p>
          <p><a href="${FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a></p>
          <p>If you have any questions, feel free to reach out to our support team.</p>
          <p>Best regards,<br>The AI Studio Pro Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} AI Studio Pro. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: 'Welcome to AI Studio Pro! 🚀',
    html,
  });
};

// Low credits warning
export const sendLowCreditsEmail = async (
  to: string,
  name: string,
  creditsRemaining: number
): Promise<boolean> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; }
        .content { padding: 30px; background: #f9f9f9; }
        .credits { font-size: 48px; text-align: center; color: #f59e0b; font-weight: bold; }
        .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Low Credits Warning ⚠️</h1>
        </div>
        <div class="content">
          <p>Hi ${name || 'there'},</p>
          <p class="credits">${creditsRemaining} credits</p>
          <p>Your AI Studio Pro credits are running low. To continue using all features without interruption, consider topping up your credits or upgrading your plan.</p>
          <p><a href="${FRONTEND_URL}/upgrade" class="button">Get More Credits</a></p>
          <p>Need help? Our support team is here for you.</p>
          <p>Best regards,<br>The AI Studio Pro Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} AI Studio Pro. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: 'Your AI Studio Pro credits are running low',
    html,
  });
};

// Subscription confirmation
export const sendSubscriptionEmail = async (
  to: string,
  name: string,
  tier: string,
  price: number
): Promise<boolean> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; }
        .content { padding: 30px; background: #f9f9f9; }
        .tier { font-size: 36px; text-align: center; color: #10b981; font-weight: bold; text-transform: capitalize; }
        .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Subscription Confirmed! 🎉</h1>
        </div>
        <div class="content">
          <p>Hi ${name || 'there'},</p>
          <p class="tier">${tier} Plan</p>
          <p>Thank you for subscribing to AI Studio Pro ${tier}! Your account has been upgraded.</p>
          <p><strong>Amount:</strong> $${price}/month</p>
          <p>You now have access to all ${tier} features. Enjoy!</p>
          <p><a href="${FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a></p>
          <p>Best regards,<br>The AI Studio Pro Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} AI Studio Pro. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: `Welcome to AI Studio Pro ${tier}! 🎉`,
    html,
  });
};

// Referral commission notification
export const sendReferralCommissionEmail = async (
  to: string,
  name: string,
  amount: number,
  totalEarnings: number
): Promise<boolean> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; }
        .content { padding: 30px; background: #f9f9f9; }
        .amount { font-size: 48px; text-align: center; color: #8b5cf6; font-weight: bold; }
        .button { display: inline-block; padding: 12px 24px; background: #8b5cf6; color: white; text-decoration: none; border-radius: 5px; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>You Earned a Referral Commission! 💰</h1>
        </div>
        <div class="content">
          <p>Hi ${name || 'there'},</p>
          <p class="amount">+$${amount.toFixed(2)}</p>
          <p>Someone you referred just subscribed to AI Studio Pro, and you've earned a commission!</p>
          <p><strong>Total earnings:</strong> $${totalEarnings.toFixed(2)}</p>
          <p>Keep sharing your referral link to earn more!</p>
          <p><a href="${FRONTEND_URL}/referrals" class="button">View Referral Dashboard</a></p>
          <p>Best regards,<br>The AI Studio Pro Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} AI Studio Pro. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: "You've earned a referral commission! 💰",
    html,
  });
};

// Credits purchased confirmation
export const sendCreditsPurchasedEmail = async (
  to: string,
  name: string,
  credits: number,
  amount: number
): Promise<boolean> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; }
        .content { padding: 30px; background: #f9f9f9; }
        .credits { font-size: 48px; text-align: center; color: #3b82f6; font-weight: bold; }
        .button { display: inline-block; padding: 12px 24px; background: #3b82f6; color: white; text-decoration: none; border-radius: 5px; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Credits Added! 🎯</h1>
        </div>
        <div class="content">
          <p>Hi ${name || 'there'},</p>
          <p class="credits">+${credits} credits</p>
          <p>Your credit purchase was successful!</p>
          <p><strong>Amount paid:</strong> $${amount}</p>
          <p>These credits have been added to your account and are ready to use.</p>
          <p><a href="${FRONTEND_URL}/dashboard" class="button">Start Creating</a></p>
          <p>Best regards,<br>The AI Studio Pro Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} AI Studio Pro. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: `${credits} credits added to your account!`,
    html,
  });
};
