/**
 * SwanyThree Pro LIVE - Authentication Service
 * JWT-based authentication with Supabase integration
 */

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

export class AuthService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'swanythree-dev-secret-change-in-prod';
    this.jwtExpiry = process.env.JWT_EXPIRY || '7d';
    this.refreshExpiry = '30d';
  }

  async register(email, password, username) {
    const existingUser = await this.findUserByEmail(email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const existingUsername = await this.findUserByUsername(username);
    if (existingUsername) {
      throw new Error('Username already taken');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { data: user, error } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: hashedPassword,
        username,
        role: 'user',
        subscription_tier: 'free',
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    const tokens = this.generateTokens(user);

    await this.createSession(user.id, tokens.refreshToken);

    return {
      user: this.sanitizeUser(user),
      ...tokens
    };
  }

  async login(email, password) {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      throw new Error('Invalid credentials');
    }

    if (user.status === 'banned') {
      throw new Error('Account has been suspended');
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id);

    const tokens = this.generateTokens(user);

    await this.createSession(user.id, tokens.refreshToken);

    return {
      user: this.sanitizeUser(user),
      ...tokens
    };
  }

  async logout(refreshToken) {
    await supabase
      .from('sessions')
      .delete()
      .eq('refresh_token', refreshToken);
  }

  async refreshTokens(refreshToken) {
    const { data: session, error } = await supabase
      .from('sessions')
      .select('*, user:users(*)')
      .eq('refresh_token', refreshToken)
      .single();

    if (error || !session) {
      throw new Error('Invalid refresh token');
    }

    if (new Date(session.expires_at) < new Date()) {
      await supabase.from('sessions').delete().eq('id', session.id);
      throw new Error('Refresh token expired');
    }

    const tokens = this.generateTokens(session.user);

    await supabase
      .from('sessions')
      .update({
        refresh_token: tokens.refreshToken,
        expires_at: this.getExpiryDate(this.refreshExpiry)
      })
      .eq('id', session.id);

    return {
      user: this.sanitizeUser(session.user),
      ...tokens
    };
  }

  async verifyToken(token) {
    try {
      const payload = jwt.verify(token, this.jwtSecret);
      const user = await this.findUserById(payload.sub);
      if (!user) throw new Error('User not found');
      return this.sanitizeUser(user);
    } catch (err) {
      throw new Error('Invalid token');
    }
  }

  generateTokens(user) {
    const accessToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        tier: user.subscription_tier
      },
      this.jwtSecret,
      { expiresIn: this.jwtExpiry }
    );

    const refreshToken = jwt.sign(
      { sub: user.id, type: 'refresh' },
      this.jwtSecret,
      { expiresIn: this.refreshExpiry }
    );

    return { accessToken, refreshToken };
  }

  async createSession(userId, refreshToken) {
    await supabase.from('sessions').insert({
      user_id: userId,
      refresh_token: refreshToken,
      expires_at: this.getExpiryDate(this.refreshExpiry),
      created_at: new Date().toISOString()
    });
  }

  async findUserById(id) {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    return data;
  }

  async findUserByEmail(email) {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    return data;
  }

  async findUserByUsername(username) {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();
    return data;
  }

  sanitizeUser(user) {
    const { password_hash, ...safeUser } = user;
    return safeUser;
  }

  getExpiryDate(duration) {
    const now = new Date();
    const match = duration.match(/(\d+)([dhm])/);
    if (!match) return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 'd':
        return new Date(now.getTime() + value * 24 * 60 * 60 * 1000);
      case 'h':
        return new Date(now.getTime() + value * 60 * 60 * 1000);
      case 'm':
        return new Date(now.getTime() + value * 60 * 1000);
      default:
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
  }

  async updatePassword(userId, currentPassword, newPassword) {
    const user = await this.findUserById(userId);
    if (!user) throw new Error('User not found');

    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) throw new Error('Current password is incorrect');

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await supabase
      .from('users')
      .update({ password_hash: hashedPassword })
      .eq('id', userId);

    await supabase
      .from('sessions')
      .delete()
      .eq('user_id', userId);
  }

  async requestPasswordReset(email) {
    const user = await this.findUserByEmail(email);
    if (!user) return;

    const resetToken = jwt.sign(
      { sub: user.id, type: 'password-reset' },
      this.jwtSecret,
      { expiresIn: '1h' }
    );

    await supabase.from('password_resets').insert({
      user_id: user.id,
      token: resetToken,
      expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    });

    return resetToken;
  }

  async resetPassword(token, newPassword) {
    const payload = jwt.verify(token, this.jwtSecret);
    if (payload.type !== 'password-reset') {
      throw new Error('Invalid reset token');
    }

    const { data: reset } = await supabase
      .from('password_resets')
      .select('*')
      .eq('token', token)
      .single();

    if (!reset || new Date(reset.expires_at) < new Date()) {
      throw new Error('Reset token expired');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await supabase
      .from('users')
      .update({ password_hash: hashedPassword })
      .eq('id', payload.sub);

    await supabase
      .from('password_resets')
      .delete()
      .eq('user_id', payload.sub);

    await supabase
      .from('sessions')
      .delete()
      .eq('user_id', payload.sub);
  }
}

export function authMiddleware(requireAuth = true) {
  return async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      if (requireAuth) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      return next();
    }

    try {
      const authService = new AuthService();
      req.user = await authService.verifyToken(token);
      next();
    } catch (err) {
      if (requireAuth) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
      next();
    }
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

export function requireTier(...tiers) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!tiers.includes(req.user.subscription_tier)) {
      return res.status(403).json({
        error: 'Subscription upgrade required',
        requiredTiers: tiers
      });
    }

    next();
  };
}
