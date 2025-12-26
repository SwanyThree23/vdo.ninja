/**
 * SwanyThree Pro LIVE - Users API Routes
 */

import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { authMiddleware } from '../services/auth.js';

export const userRouter = Router();

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Update profile schema
const updateProfileSchema = z.object({
  display_name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  avatar_url: z.string().url().optional(),
  settings: z.object({}).passthrough().optional()
});

// Get user profile
userRouter.get('/:username', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        id,
        username,
        display_name,
        avatar_url,
        bio,
        role,
        follower_count,
        following_count,
        total_views,
        created_at
      `)
      .eq('username', req.params.username)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's streams
userRouter.get('/:username/streams', async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('username', req.params.username)
      .single();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let query = supabase
      .from('streams')
      .select('*')
      .eq('user_id', user.id)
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

// Update own profile
userRouter.patch('/me', authMiddleware(), async (req, res) => {
  try {
    const updates = updateProfileSchema.parse(req.body);

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.user.id)
      .select(`
        id,
        username,
        email,
        display_name,
        avatar_url,
        bio,
        role,
        subscription_tier,
        follower_count,
        following_count,
        total_views,
        settings,
        created_at
      `)
      .single();

    if (error) throw error;

    res.json({ user: data });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: err.message });
  }
});

// Get stream key
userRouter.get('/me/stream-key', authMiddleware(), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('stream_key')
      .eq('id', req.user.id)
      .single();

    if (error) throw error;

    res.json({ streamKey: data.stream_key });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Regenerate stream key
userRouter.post('/me/stream-key/regenerate', authMiddleware(), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({ stream_key: crypto.randomUUID() })
      .eq('id', req.user.id)
      .select('stream_key')
      .single();

    if (error) throw error;

    res.json({ streamKey: data.stream_key });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Follow user
userRouter.post('/:username/follow', authMiddleware(), async (req, res) => {
  try {
    const { data: targetUser } = await supabase
      .from('users')
      .select('id')
      .eq('username', req.params.username)
      .single();

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (targetUser.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const { error } = await supabase
      .from('followers')
      .insert({
        follower_id: req.user.id,
        following_id: targetUser.id
      });

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Already following' });
      }
      throw error;
    }

    res.json({ message: 'Following successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unfollow user
userRouter.delete('/:username/follow', authMiddleware(), async (req, res) => {
  try {
    const { data: targetUser } = await supabase
      .from('users')
      .select('id')
      .eq('username', req.params.username)
      .single();

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { error } = await supabase
      .from('followers')
      .delete()
      .eq('follower_id', req.user.id)
      .eq('following_id', targetUser.id);

    if (error) throw error;

    res.json({ message: 'Unfollowed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get following status
userRouter.get('/:username/following', authMiddleware(false), async (req, res) => {
  try {
    if (!req.user) {
      return res.json({ following: false });
    }

    const { data: targetUser } = await supabase
      .from('users')
      .select('id')
      .eq('username', req.params.username)
      .single();

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { data } = await supabase
      .from('followers')
      .select('id')
      .eq('follower_id', req.user.id)
      .eq('following_id', targetUser.id)
      .single();

    res.json({ following: !!data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get followers
userRouter.get('/:username/followers', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('username', req.params.username)
      .single();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { data, error } = await supabase
      .from('followers')
      .select(`
        follower:users!follower_id(id, username, display_name, avatar_url)
      `)
      .eq('following_id', user.id)
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (error) throw error;

    res.json({ followers: data.map(f => f.follower) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get notifications
userRouter.get('/me/notifications', authMiddleware(), async (req, res) => {
  try {
    const { limit = 20, unread_only } = req.query;

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (unread_only === 'true') {
      query = query.eq('read', false);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({ notifications: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark notifications as read
userRouter.post('/me/notifications/read', authMiddleware(), async (req, res) => {
  try {
    const { ids } = req.body;

    let query = supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', req.user.id);

    if (ids && Array.isArray(ids)) {
      query = query.in('id', ids);
    }

    const { error } = await query;

    if (error) throw error;

    res.json({ message: 'Notifications marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user analytics
userRouter.get('/me/analytics', authMiddleware(), async (req, res) => {
  try {
    const { period = '7d' } = req.query;

    const days = parseInt(period) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', req.user.id)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (error) throw error;

    const totals = data.reduce(
      (acc, day) => ({
        total_views: acc.total_views + day.total_views,
        unique_viewers: acc.unique_viewers + day.unique_viewers,
        total_watch_time: acc.total_watch_time + day.total_watch_time,
        new_followers: acc.new_followers + day.new_followers
      }),
      { total_views: 0, unique_viewers: 0, total_watch_time: 0, new_followers: 0 }
    );

    res.json({ analytics: data, totals });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
