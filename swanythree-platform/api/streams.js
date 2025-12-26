/**
 * SwanyThree Pro LIVE - Streams API Routes
 */

import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { authMiddleware, requireTier } from '../services/auth.js';

export const streamRouter = Router();

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Validation schemas
const createStreamSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).max(10).optional(),
  quality: z.enum(['480p', '720p', '1080p', '1440p', '4k']).optional(),
  is_mature: z.boolean().optional()
});

const updateStreamSchema = createStreamSchema.partial();

// Get live streams (public)
streamRouter.get('/live', async (req, res) => {
  try {
    const { category, limit = 20, offset = 0 } = req.query;

    let query = supabase
      .from('streams')
      .select(`
        *,
        user:users(id, username, display_name, avatar_url)
      `)
      .eq('status', 'live')
      .order('viewer_count', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    res.json({ streams: data, total: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single stream
streamRouter.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('streams')
      .select(`
        *,
        user:users(id, username, display_name, avatar_url, bio, follower_count)
      `)
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    res.json({ stream: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stream by username
streamRouter.get('/user/:username', async (req, res) => {
  try {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('username', req.params.username)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { data, error } = await supabase
      .from('streams')
      .select(`
        *,
        user:users(id, username, display_name, avatar_url, bio, follower_count)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      return res.json({ stream: null });
    }

    res.json({ stream: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new stream (authenticated)
streamRouter.post('/', authMiddleware(), async (req, res) => {
  try {
    const data = createStreamSchema.parse(req.body);

    const { data: existingLive } = await supabase
      .from('streams')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('status', 'live')
      .single();

    if (existingLive) {
      return res.status(400).json({ error: 'You already have a live stream' });
    }

    const maxQuality = getMaxQuality(req.user.subscription_tier);
    const requestedQuality = data.quality || '1080p';
    const quality = isQualityAllowed(requestedQuality, maxQuality) ? requestedQuality : maxQuality;

    const { data: stream, error } = await supabase
      .from('streams')
      .insert({
        user_id: req.user.id,
        title: data.title,
        description: data.description,
        category: data.category,
        tags: data.tags || [],
        quality,
        is_mature: data.is_mature || false,
        status: 'offline'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ stream });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update stream
streamRouter.patch('/:id', authMiddleware(), async (req, res) => {
  try {
    const { data: stream } = await supabase
      .from('streams')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    if (stream.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updates = updateStreamSchema.parse(req.body);

    if (updates.quality) {
      const maxQuality = getMaxQuality(req.user.subscription_tier);
      if (!isQualityAllowed(updates.quality, maxQuality)) {
        updates.quality = maxQuality;
      }
    }

    const { data: updated, error } = await supabase
      .from('streams')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ stream: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    res.status(500).json({ error: err.message });
  }
});

// Start stream
streamRouter.post('/:id/start', authMiddleware(), async (req, res) => {
  try {
    const { data: stream } = await supabase
      .from('streams')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    if (stream.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (stream.status === 'live') {
      return res.status(400).json({ error: 'Stream is already live' });
    }

    const { data: updated, error } = await supabase
      .from('streams')
      .update({
        status: 'live',
        started_at: new Date().toISOString(),
        viewer_count: 0
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ stream: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// End stream
streamRouter.post('/:id/end', authMiddleware(), async (req, res) => {
  try {
    const { data: stream } = await supabase
      .from('streams')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    if (stream.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const duration = stream.started_at
      ? Math.floor((Date.now() - new Date(stream.started_at).getTime()) / 1000)
      : 0;

    const { data: updated, error } = await supabase
      .from('streams')
      .update({
        status: 'ended',
        ended_at: new Date().toISOString(),
        duration
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from('users')
      .update({
        total_views: supabase.raw('total_views + ?', [stream.total_views])
      })
      .eq('id', req.user.id);

    res.json({ stream: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete stream
streamRouter.delete('/:id', authMiddleware(), async (req, res) => {
  try {
    const { data: stream } = await supabase
      .from('streams')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    if (stream.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (stream.status === 'live') {
      return res.status(400).json({ error: 'Cannot delete a live stream' });
    }

    const { error } = await supabase
      .from('streams')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Stream deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stream chat history
streamRouter.get('/:id/chat', async (req, res) => {
  try {
    const { limit = 50, before } = req.query;

    let query = supabase
      .from('chat_messages')
      .select(`
        *,
        user:users(id, username, display_name, avatar_url)
      `)
      .eq('stream_id', req.params.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (before) {
      query = query.lt('created_at', before);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({ messages: data.reverse() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get categories
streamRouter.get('/categories/all', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('stream_count', { ascending: false });

    if (error) throw error;

    res.json({ categories: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper functions
function getMaxQuality(tier) {
  switch (tier) {
    case 'enterprise':
      return '4k';
    case 'pro':
      return '1440p';
    default:
      return '1080p';
  }
}

function isQualityAllowed(requested, max) {
  const levels = ['480p', '720p', '1080p', '1440p', '4k'];
  return levels.indexOf(requested) <= levels.indexOf(max);
}
