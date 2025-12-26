/**
 * SwanyThree Pro LIVE - Admin API Routes
 */

import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { authMiddleware, requireRole } from '../services/auth.js';

export const adminRouter = Router();

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// All admin routes require admin role
adminRouter.use(authMiddleware());
adminRouter.use(requireRole('admin', 'moderator'));

// Dashboard stats
adminRouter.get('/stats', async (req, res) => {
  try {
    const [users, streams, activeStreams, revenue] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact', head: true }),
      supabase.from('streams').select('id', { count: 'exact', head: true }),
      supabase.from('streams').select('id', { count: 'exact', head: true }).eq('status', 'live'),
      supabase.from('payments').select('amount').eq('status', 'succeeded')
    ]);

    const totalRevenue = revenue.data?.reduce((sum, p) => sum + p.amount, 0) || 0;

    res.json({
      stats: {
        totalUsers: users.count || 0,
        totalStreams: streams.count || 0,
        liveStreams: activeStreams.count || 0,
        totalRevenue: totalRevenue / 100
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get users
adminRouter.get('/users', requireRole('admin'), async (req, res) => {
  try {
    const { limit = 50, offset = 0, search, status, role } = req.query;

    let query = supabase
      .from('users')
      .select('id, email, username, display_name, role, subscription_tier, status, created_at, last_login')
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (search) {
      query = query.or(`username.ilike.%${search}%,email.ilike.%${search}%`);
    }
    if (status) {
      query = query.eq('status', status);
    }
    if (role) {
      query = query.eq('role', role);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    res.json({ users: data, total: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user
adminRouter.patch('/users/:id', requireRole('admin'), async (req, res) => {
  try {
    const { role, status, subscription_tier } = req.body;
    const updates = {};

    if (role) updates.role = role;
    if (status) updates.status = status;
    if (subscription_tier) updates.subscription_tier = subscription_tier;

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ban user
adminRouter.post('/users/:id/ban', requireRole('admin'), async (req, res) => {
  try {
    const { reason } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({ status: 'banned' })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    await supabase.from('moderation_logs').insert({
      moderator_id: req.user.id,
      target_user_id: req.params.id,
      action: 'ban',
      reason
    });

    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unban user
adminRouter.post('/users/:id/unban', requireRole('admin'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({ status: 'active' })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    await supabase.from('moderation_logs').insert({
      moderator_id: req.user.id,
      target_user_id: req.params.id,
      action: 'unban'
    });

    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all streams
adminRouter.get('/streams', async (req, res) => {
  try {
    const { limit = 50, offset = 0, status } = req.query;

    let query = supabase
      .from('streams')
      .select(`
        *,
        user:users(id, username, display_name)
      `)
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({ streams: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// End stream (admin action)
adminRouter.post('/streams/:id/end', async (req, res) => {
  try {
    const { reason } = req.body;

    const { data, error } = await supabase
      .from('streams')
      .update({
        status: 'ended',
        ended_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select('*, user:users(id)')
      .single();

    if (error) throw error;

    await supabase.from('moderation_logs').insert({
      stream_id: req.params.id,
      moderator_id: req.user.id,
      target_user_id: data.user.id,
      action: 'end_stream',
      reason
    });

    res.json({ stream: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get moderation logs
adminRouter.get('/moderation', async (req, res) => {
  try {
    const { limit = 50, offset = 0, action } = req.query;

    let query = supabase
      .from('moderation_logs')
      .select(`
        *,
        moderator:users!moderator_id(username),
        target:users!target_user_id(username)
      `)
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (action) {
      query = query.eq('action', action);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({ logs: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get AI moderation flags
adminRouter.get('/ai-moderation', async (req, res) => {
  try {
    const { limit = 50, reviewed } = req.query;

    let query = supabase
      .from('ai_moderation')
      .select(`
        *,
        stream:streams(id, title, user:users(username))
      `)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (reviewed !== undefined) {
      query = query.eq('reviewed', reviewed === 'true');
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({ flags: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Review AI moderation flag
adminRouter.post('/ai-moderation/:id/review', async (req, res) => {
  try {
    const { action } = req.body;

    const { data, error } = await supabase
      .from('ai_moderation')
      .update({
        reviewed: true,
        reviewed_by: req.user.id,
        action_taken: action
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ flag: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get categories
adminRouter.get('/categories', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) throw error;

    res.json({ categories: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create category
adminRouter.post('/categories', requireRole('admin'), async (req, res) => {
  try {
    const { name, description, icon_url } = req.body;

    const slug = name.toLowerCase().replace(/\s+/g, '-');

    const { data, error } = await supabase
      .from('categories')
      .insert({ name, slug, description, icon_url })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ category: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update category
adminRouter.patch('/categories/:id', requireRole('admin'), async (req, res) => {
  try {
    const { name, description, icon_url, is_active } = req.body;
    const updates = {};

    if (name) {
      updates.name = name;
      updates.slug = name.toLowerCase().replace(/\s+/g, '-');
    }
    if (description !== undefined) updates.description = description;
    if (icon_url !== undefined) updates.icon_url = icon_url;
    if (is_active !== undefined) updates.is_active = is_active;

    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ category: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get revenue reports
adminRouter.get('/revenue', requireRole('admin'), async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = parseInt(period) || 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('payments')
      .select('amount, created_at')
      .eq('status', 'succeeded')
      .gte('created_at', startDate.toISOString());

    if (error) throw error;

    const dailyRevenue = {};
    data.forEach(payment => {
      const date = payment.created_at.split('T')[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + payment.amount;
    });

    const total = data.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      total: total / 100,
      daily: Object.entries(dailyRevenue).map(([date, amount]) => ({
        date,
        amount: amount / 100
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
