/**
 * SwanyThree Pro LIVE - AI Gateway (OpenRouter Integration)
 * Content moderation and AI-powered features
 */

import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { authMiddleware, requireTier } from '../services/auth.js';

export const aiRouter = Router();

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// AI Models available
const MODELS = {
  fast: 'anthropic/claude-3-haiku',
  balanced: 'anthropic/claude-3-sonnet',
  powerful: 'anthropic/claude-3-opus'
};

// Rate limits per tier
const RATE_LIMITS = {
  free: { requests: 10, window: 3600000 },
  pro: { requests: 100, window: 3600000 },
  enterprise: { requests: 1000, window: 3600000 }
};

const userRequests = new Map();

function checkRateLimit(userId, tier) {
  const limits = RATE_LIMITS[tier] || RATE_LIMITS.free;
  const now = Date.now();
  const userHistory = userRequests.get(userId) || [];

  const recentRequests = userHistory.filter(t => now - t < limits.window);

  if (recentRequests.length >= limits.requests) {
    return false;
  }

  recentRequests.push(now);
  userRequests.set(userId, recentRequests);
  return true;
}

async function callOpenRouter(model, messages, options = {}) {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.APP_URL,
      'X-Title': 'SwanyThree Pro LIVE'
    },
    body: JSON.stringify({
      model: MODELS[model] || MODELS.fast,
      messages,
      max_tokens: options.maxTokens || 1000,
      temperature: options.temperature || 0.7,
      ...options
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'AI request failed');
  }

  return response.json();
}

// Content moderation endpoint
aiRouter.post('/moderate', authMiddleware(), async (req, res) => {
  try {
    const { content, contentType = 'chat', streamId } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content required' });
    }

    const result = await callOpenRouter('fast', [
      {
        role: 'system',
        content: `You are a content moderator. Analyze the following ${contentType} content and determine if it violates community guidelines.

Guidelines violations include:
- Hate speech or discrimination
- Harassment or bullying
- Violence or threats
- Sexual content
- Spam or scams
- Personal information exposure
- Illegal activities

Respond with JSON: {"safe": boolean, "flags": ["category1"], "confidence": 0.0-1.0, "reason": "brief explanation"}`
      },
      {
        role: 'user',
        content: content.slice(0, 2000)
      }
    ], { temperature: 0.1 });

    let moderation;
    try {
      const responseText = result.choices[0].message.content;
      moderation = JSON.parse(responseText);
    } catch {
      moderation = { safe: true, flags: [], confidence: 0.5 };
    }

    if (!moderation.safe && streamId) {
      await supabase.from('ai_moderation').insert({
        stream_id: streamId,
        content_type: contentType,
        content: content.slice(0, 500),
        flags: moderation.flags,
        confidence: moderation.confidence,
        action_taken: moderation.confidence > 0.9 ? 'auto_removed' : 'flagged'
      });
    }

    res.json({ moderation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate stream title suggestions
aiRouter.post('/suggest-title', authMiddleware(), async (req, res) => {
  try {
    const tier = req.user.subscription_tier || 'free';
    if (!checkRateLimit(req.user.id, tier)) {
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }

    const { category, description, style } = req.body;

    const result = await callOpenRouter('fast', [
      {
        role: 'system',
        content: 'You are a creative assistant helping streamers create engaging titles. Generate 5 catchy, concise stream titles. Respond with JSON: {"titles": ["title1", "title2", ...]}'
      },
      {
        role: 'user',
        content: `Category: ${category || 'General'}
Description: ${description || 'A live stream'}
Style: ${style || 'professional and engaging'}`
      }
    ], { temperature: 0.9 });

    let suggestions;
    try {
      suggestions = JSON.parse(result.choices[0].message.content);
    } catch {
      suggestions = { titles: ['Live Stream'] };
    }

    res.json({ suggestions: suggestions.titles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Chat response suggestions (for streamers)
aiRouter.post('/chat-response', authMiddleware(), requireTier('pro', 'enterprise'), async (req, res) => {
  try {
    const tier = req.user.subscription_tier;
    if (!checkRateLimit(req.user.id, tier)) {
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }

    const { messages, context, tone } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array required' });
    }

    const result = await callOpenRouter('balanced', [
      {
        role: 'system',
        content: `You are helping a streamer respond to their chat. Generate a friendly, ${tone || 'casual'} response.
Context about the stream: ${context || 'General live stream'}
Keep responses brief (1-2 sentences). Respond with JSON: {"response": "your suggested response"}`
      },
      ...messages.slice(-5).map(m => ({
        role: 'user',
        content: `${m.username}: ${m.message}`
      }))
    ], { temperature: 0.8 });

    let suggestion;
    try {
      suggestion = JSON.parse(result.choices[0].message.content);
    } catch {
      suggestion = { response: 'Thanks for the message!' };
    }

    res.json({ suggestion: suggestion.response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate stream summary
aiRouter.post('/stream-summary', authMiddleware(), requireTier('pro', 'enterprise'), async (req, res) => {
  try {
    const tier = req.user.subscription_tier;
    if (!checkRateLimit(req.user.id, tier)) {
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }

    const { streamId } = req.body;

    const { data: stream } = await supabase
      .from('streams')
      .select('title, description, category, duration, peak_viewers, total_views')
      .eq('id', streamId)
      .single();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    const { data: chatMessages } = await supabase
      .from('chat_messages')
      .select('message')
      .eq('stream_id', streamId)
      .limit(100);

    const chatSample = chatMessages?.map(m => m.message).join('\n') || '';

    const result = await callOpenRouter('balanced', [
      {
        role: 'system',
        content: `You are a stream analytics assistant. Create a brief summary and highlights for a completed stream. Include:
1. Stream overview
2. Key highlights or moments based on chat activity
3. Engagement insights
4. Suggestions for future streams

Respond with JSON: {"summary": "...", "highlights": ["..."], "insights": "...", "suggestions": ["..."]}`
      },
      {
        role: 'user',
        content: `Stream: ${stream.title}
Category: ${stream.category}
Duration: ${Math.floor(stream.duration / 60)} minutes
Peak Viewers: ${stream.peak_viewers}
Total Views: ${stream.total_views}

Chat activity sample:
${chatSample.slice(0, 2000)}`
      }
    ], { temperature: 0.6 });

    let summary;
    try {
      summary = JSON.parse(result.choices[0].message.content);
    } catch {
      summary = { summary: 'Stream completed successfully.', highlights: [], insights: '', suggestions: [] };
    }

    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Translate chat message
aiRouter.post('/translate', authMiddleware(), async (req, res) => {
  try {
    const tier = req.user.subscription_tier || 'free';
    if (!checkRateLimit(req.user.id, tier)) {
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }

    const { text, targetLanguage = 'en' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text required' });
    }

    const result = await callOpenRouter('fast', [
      {
        role: 'system',
        content: `Translate the following text to ${targetLanguage}. Only respond with the translation, nothing else.`
      },
      {
        role: 'user',
        content: text.slice(0, 500)
      }
    ], { temperature: 0.1 });

    const translation = result.choices[0].message.content;

    res.json({ translation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get AI usage stats
aiRouter.get('/usage', authMiddleware(), async (req, res) => {
  try {
    const tier = req.user.subscription_tier || 'free';
    const limits = RATE_LIMITS[tier];
    const userHistory = userRequests.get(req.user.id) || [];
    const now = Date.now();
    const recentRequests = userHistory.filter(t => now - t < limits.window);

    res.json({
      used: recentRequests.length,
      limit: limits.requests,
      resetIn: limits.window - (now - (recentRequests[0] || now))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
