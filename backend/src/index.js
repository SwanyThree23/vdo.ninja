import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { mcpManager } from './mcp/integrations.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan('combined'));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API routes
app.get('/api/metrics', async (req, res) => {
  res.json({
    viewers: 2847,
    revenue: 1249.50,
    aiAgents: 8,
    uptime: 99.9,
    activeStreams: 1,
    chatMessages: 5621
  });
});

app.get('/api/agents', async (req, res) => {
  res.json([
    { name: 'Voice AI Agent', status: 'active', tasks: 143 },
    { name: 'Content Moderator', status: 'active', tasks: 2847 },
    { name: 'Highlight Generator', status: 'active', tasks: 47 },
    { name: 'Analytics Engine', status: 'active', tasks: 89 },
    { name: 'Chat Aggregator', status: 'active', tasks: 5621 },
    { name: 'Sponsor Tracker', status: 'active', tasks: 23 },
    { name: 'Content Writer', status: 'active', tasks: 67 },
    { name: 'Scene Controller', status: 'active', tasks: 312 }
  ]);
});

app.get('/api/integrations', async (req, res) => {
  const clients = mcpManager.listClients();
  res.json({
    connected: clients,
    total: clients.length
  });
});

// WebSocket handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send initial metrics
  socket.emit('metrics', {
    viewers: 2847,
    revenue: 1249.50,
    aiAgents: 8,
    uptime: 99.9
  });

  // Handle events
  socket.on('subscribe', (channel) => {
    socket.join(channel);
    console.log(`Client ${socket.id} subscribed to ${channel}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Simulate real-time updates
setInterval(() => {
  io.emit('metrics', {
    viewers: Math.floor(2800 + Math.random() * 100),
    revenue: (1200 + Math.random() * 100).toFixed(2),
    aiAgents: 8,
    uptime: 99.9
  });
}, 5000);

// Initialize and start server
const PORT = process.env.PORT || 3001;

async function start() {
  try {
    // Initialize MCP clients
    await mcpManager.initialize();
    console.log('MCP clients initialized');

    httpServer.listen(PORT, () => {
      console.log(`SwanyThree Ultimate Backend running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down...');
  await mcpManager.disconnect();
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

start();
