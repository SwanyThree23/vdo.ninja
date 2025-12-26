/**
 * SwanyThree Pro LIVE - Main Server
 * Express + WebSocket backend for HD/4K streaming platform
 */

import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';

import { authRouter } from '../api/auth.js';
import { streamRouter } from '../api/streams.js';
import { userRouter } from '../api/users.js';
import { subscriptionRouter } from '../api/subscriptions.js';
import { adminRouter } from '../api/admin.js';
import { aiRouter } from '../api/ai.js';
import { webhookRouter } from '../api/webhooks.js';
import { WebRTCService } from '../services/webrtc.js';
import { AuthService } from '../services/auth.js';

config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Services
const webrtcService = new WebRTCService();
const authService = new AuthService();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      mediaSrc: ["'self'", "blob:", "https:"],
      connectSrc: ["'self'", "wss:", "https://api.openrouter.ai", "https://api.stripe.com"],
      frameSrc: ["https://js.stripe.com"]
    }
  }
}));

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('client'));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many auth attempts, please try again later.' }
});

// API Routes
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/streams', apiLimiter, streamRouter);
app.use('/api/users', apiLimiter, userRouter);
app.use('/api/subscriptions', apiLimiter, subscriptionRouter);
app.use('/api/admin', apiLimiter, adminRouter);
app.use('/api/ai', apiLimiter, aiRouter);
app.use('/webhooks', webhookRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// WebSocket connection handling
const clients = new Map();
const rooms = new Map();

wss.on('connection', async (ws, req) => {
  const token = new URL(req.url, 'http://localhost').searchParams.get('token');

  let user = null;
  if (token) {
    try {
      user = await authService.verifyToken(token);
    } catch (err) {
      console.error('WebSocket auth failed:', err.message);
    }
  }

  const clientId = crypto.randomUUID();
  const client = {
    id: clientId,
    ws,
    user,
    room: null,
    role: 'viewer',
    joinedAt: Date.now()
  };

  clients.set(clientId, client);

  ws.send(JSON.stringify({
    type: 'connected',
    clientId,
    authenticated: !!user
  }));

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data);
      await handleWebSocketMessage(client, message);
    } catch (err) {
      ws.send(JSON.stringify({ type: 'error', message: err.message }));
    }
  });

  ws.on('close', () => {
    handleClientDisconnect(client);
    clients.delete(clientId);
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err);
  });
});

async function handleWebSocketMessage(client, message) {
  const { type, payload } = message;

  switch (type) {
    case 'join-room':
      await handleJoinRoom(client, payload);
      break;

    case 'leave-room':
      handleLeaveRoom(client);
      break;

    case 'offer':
    case 'answer':
    case 'ice-candidate':
      handleSignaling(client, type, payload);
      break;

    case 'chat':
      handleChat(client, payload);
      break;

    case 'stream-start':
      await handleStreamStart(client, payload);
      break;

    case 'stream-end':
      handleStreamEnd(client);
      break;

    case 'viewer-count':
      sendViewerCount(client);
      break;

    case 'ping':
      client.ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
      break;

    default:
      client.ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
  }
}

async function handleJoinRoom(client, payload) {
  const { roomId, role = 'viewer' } = payload;

  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      broadcaster: null,
      viewers: new Set(),
      chat: [],
      createdAt: Date.now()
    });
  }

  const room = rooms.get(roomId);
  client.room = roomId;
  client.role = role;

  if (role === 'broadcaster') {
    if (room.broadcaster && room.broadcaster !== client.id) {
      client.ws.send(JSON.stringify({
        type: 'error',
        message: 'Room already has a broadcaster'
      }));
      return;
    }
    room.broadcaster = client.id;
  } else {
    room.viewers.add(client.id);
  }

  client.ws.send(JSON.stringify({
    type: 'room-joined',
    roomId,
    role,
    viewerCount: room.viewers.size
  }));

  broadcastToRoom(roomId, {
    type: 'viewer-update',
    count: room.viewers.size
  }, client.id);
}

function handleLeaveRoom(client) {
  if (!client.room) return;

  const room = rooms.get(client.room);
  if (!room) return;

  if (client.role === 'broadcaster') {
    room.broadcaster = null;
    broadcastToRoom(client.room, { type: 'stream-ended' });
  } else {
    room.viewers.delete(client.id);
    broadcastToRoom(client.room, {
      type: 'viewer-update',
      count: room.viewers.size
    });
  }

  client.room = null;
  client.role = 'viewer';
}

function handleSignaling(client, type, payload) {
  if (!client.room) return;

  const { targetId, ...signalData } = payload;
  const target = clients.get(targetId);

  if (target && target.ws.readyState === 1) {
    target.ws.send(JSON.stringify({
      type,
      senderId: client.id,
      ...signalData
    }));
  }
}

function handleChat(client, payload) {
  if (!client.room) return;

  const room = rooms.get(client.room);
  if (!room) return;

  const chatMessage = {
    id: crypto.randomUUID(),
    senderId: client.id,
    username: client.user?.username || `Guest-${client.id.slice(0, 6)}`,
    message: payload.message.slice(0, 500),
    timestamp: Date.now()
  };

  room.chat.push(chatMessage);
  if (room.chat.length > 100) {
    room.chat.shift();
  }

  broadcastToRoom(client.room, {
    type: 'chat-message',
    ...chatMessage
  });
}

async function handleStreamStart(client, payload) {
  if (!client.room || client.role !== 'broadcaster') return;

  const room = rooms.get(client.room);
  if (!room) return;

  room.streamInfo = {
    title: payload.title,
    quality: payload.quality || '1080p',
    startedAt: Date.now()
  };

  broadcastToRoom(client.room, {
    type: 'stream-started',
    broadcasterId: client.id,
    ...room.streamInfo
  });
}

function handleStreamEnd(client) {
  if (!client.room || client.role !== 'broadcaster') return;

  const room = rooms.get(client.room);
  if (room) {
    delete room.streamInfo;
    broadcastToRoom(client.room, { type: 'stream-ended' });
  }
}

function sendViewerCount(client) {
  if (!client.room) return;

  const room = rooms.get(client.room);
  if (room) {
    client.ws.send(JSON.stringify({
      type: 'viewer-count',
      count: room.viewers.size
    }));
  }
}

function broadcastToRoom(roomId, message, excludeId = null) {
  const room = rooms.get(roomId);
  if (!room) return;

  const allIds = [...room.viewers];
  if (room.broadcaster) allIds.push(room.broadcaster);

  for (const clientId of allIds) {
    if (clientId === excludeId) continue;

    const client = clients.get(clientId);
    if (client && client.ws.readyState === 1) {
      client.ws.send(JSON.stringify(message));
    }
  }
}

function handleClientDisconnect(client) {
  handleLeaveRoom(client);
}

// Cleanup inactive rooms periodically
setInterval(() => {
  const now = Date.now();
  for (const [roomId, room] of rooms) {
    const isEmpty = !room.broadcaster && room.viewers.size === 0;
    const isOld = now - room.createdAt > 24 * 60 * 60 * 1000;

    if (isEmpty && isOld) {
      rooms.delete(roomId);
    }
  }
}, 60 * 60 * 1000);

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║          SwanyThree Pro LIVE - Server Started             ║
╠═══════════════════════════════════════════════════════════╣
║  HTTP Server: http://localhost:${PORT}                       ║
║  WebSocket:   ws://localhost:${PORT}/ws                      ║
║  Environment: ${process.env.NODE_ENV || 'development'}                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

export { app, server, wss };
