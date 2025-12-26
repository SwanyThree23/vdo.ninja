import { Router, Response } from 'express';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../utils/prisma.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken,
  revokeAllUserRefreshTokens,
} from '../utils/jwt.js';
import { signupSchema, loginSchema } from '../utils/validation.js';
import { createAuditLog, AUDIT_ACTIONS } from '../services/audit.js';
import { sendWelcomeEmail } from '../services/email.js';
import { authenticate } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const BCRYPT_ROUNDS = 10;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 60;

// Signup
router.post('/signup', authRateLimiter, async (req, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return res.status(409).json({
        error: 'Email already registered',
        message: 'An account with this email already exists',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, BCRYPT_ROUNDS);

    // Generate referral code
    const referralCode = uuidv4().substring(0, 8).toUpperCase();

    // Create user
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        password: hashedPassword,
        name: validatedData.name,
        referralCode,
        referredBy: validatedData.referralCode,
      },
      select: {
        id: true,
        email: true,
        name: true,
        tier: true,
        credits: true,
        referralCode: true,
        createdAt: true,
      },
    });

    // Create referral record
    await prisma.referral.create({
      data: {
        userId: user.id,
        code: referralCode,
      },
    });

    // Track referral click/signup if referral code provided
    if (validatedData.referralCode) {
      await prisma.referral.updateMany({
        where: { code: validatedData.referralCode },
        data: { clicks: { increment: 1 } },
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      tier: user.tier,
    });
    const refreshToken = await generateRefreshToken(user.id);

    // Create audit log
    await createAuditLog({
      userId: user.id,
      action: AUDIT_ACTIONS.SIGNUP,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      metadata: { referralCode: validatedData.referralCode },
    });

    // Send welcome email (async)
    sendWelcomeEmail(user.email, user.name || '').catch((err) =>
      console.error('Failed to send welcome email:', err)
    );

    res.status(201).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Invalid input data',
        details: error,
      });
    }
    console.error('Signup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during signup',
    });
  }
});

// Login
router.post('/login', authRateLimiter, async (req, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect',
      });
    }

    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000
      );
      return res.status(403).json({
        error: 'Account locked',
        message: `Too many failed attempts. Try again in ${remainingMinutes} minutes.`,
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      validatedData.password,
      user.password
    );

    if (!isPasswordValid) {
      // Increment failed attempts
      const newFailedAttempts = user.failedLoginAttempts + 1;
      const updates: { failedLoginAttempts: number; lockedUntil?: Date } = {
        failedLoginAttempts: newFailedAttempts,
      };

      // Lock account if max attempts reached
      if (newFailedAttempts >= MAX_FAILED_ATTEMPTS) {
        updates.lockedUntil = new Date(
          Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000
        );

        await createAuditLog({
          userId: user.id,
          action: AUDIT_ACTIONS.ACCOUNT_LOCKED,
          ipAddress: req.ip || '',
          userAgent: req.headers['user-agent'] || '',
          success: false,
        });
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updates,
      });

      await createAuditLog({
        userId: user.id,
        action: AUDIT_ACTIONS.LOGIN_FAILED,
        ipAddress: req.ip || '',
        userAgent: req.headers['user-agent'] || '',
        success: false,
        metadata: { failedAttempts: newFailedAttempts },
      });

      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect',
      });
    }

    // Reset failed attempts on successful login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastActive: new Date(),
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      tier: user.tier,
    });
    const refreshToken = await generateRefreshToken(user.id);

    // Create audit log
    await createAuditLog({
      userId: user.id,
      action: AUDIT_ACTIONS.LOGIN,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
    });

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          tier: user.tier,
          credits: user.credits,
          referralCode: user.referralCode,
        },
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Invalid input data',
      });
    }
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during login',
    });
  }
});

// Refresh token
router.post('/refresh', async (req, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        error: 'Missing refresh token',
        message: 'Refresh token is required',
      });
    }

    const result = await verifyRefreshToken(refreshToken);

    if (!result) {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'Refresh token is invalid or expired',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: result.userId },
      select: {
        id: true,
        email: true,
        tier: true,
        lockedUntil: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        error: 'User not found',
        message: 'User associated with token not found',
      });
    }

    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      return res.status(403).json({
        error: 'Account locked',
        message: 'Account is locked',
      });
    }

    // Revoke old refresh token
    await revokeRefreshToken(refreshToken);

    // Generate new tokens
    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      tier: user.tier,
    });
    const newRefreshToken = await generateRefreshToken(user.id);

    await createAuditLog({
      userId: user.id,
      action: AUDIT_ACTIONS.TOKEN_REFRESH,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
    });

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during token refresh',
    });
  }
});

// Logout
router.post('/logout', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { refreshToken, logoutAll } = req.body;

    if (logoutAll) {
      // Revoke all refresh tokens for user
      await revokeAllUserRefreshTokens(req.user!.id);
    } else if (refreshToken) {
      // Revoke specific refresh token
      await revokeRefreshToken(refreshToken);
    }

    await createAuditLog({
      userId: req.user!.id,
      action: AUDIT_ACTIONS.LOGOUT,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      metadata: { logoutAll },
    });

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during logout',
    });
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        tier: true,
        credits: true,
        usage: true,
        referralCode: true,
        referralEarnings: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
        lastActive: true,
        createdAt: true,
        _count: {
          select: {
            videos: true,
            projects: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching user data',
    });
  }
});

// Update profile
router.patch('/me', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name },
      select: {
        id: true,
        email: true,
        name: true,
        tier: true,
        credits: true,
      },
    });

    await createAuditLog({
      userId: req.user!.id,
      action: AUDIT_ACTIONS.PROFILE_UPDATED,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      metadata: { name },
    });

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while updating profile',
    });
  }
});

// Change password
router.post('/change-password', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { password: true },
    });

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid current password',
      });
    }

    // Validate new password
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        error: 'Invalid password',
        message:
          'Password must contain uppercase, lowercase, number, and special character',
      });
    }

    // Hash and update password
    const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { password: hashedPassword },
    });

    // Revoke all refresh tokens
    await revokeAllUserRefreshTokens(req.user!.id);

    await createAuditLog({
      userId: req.user!.id,
      action: AUDIT_ACTIONS.PASSWORD_CHANGE,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
    });

    res.json({
      success: true,
      message: 'Password changed successfully. Please log in again.',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while changing password',
    });
  }
});

export default router;
