/**
 * SwanyBot Complete - Backend Server
 * Express + Apollo GraphQL Server
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs } from './schema/types.js';
import { resolvers } from './resolvers/index.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'swanybot-backend',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Initialize Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

async function startServer() {
  try {
    // Start Apollo Server
    await server.start();
    console.log('Apollo Server started');

    // Apply GraphQL middleware
    app.use(
      '/graphql',
      expressMiddleware(server, {
        context: async ({ req }) => ({
          headers: req.headers,
        }),
      })
    );

    // Start Express server
    app.listen(PORT, () => {
      console.log(`🚀 SwanyBot Backend running at http://localhost:${PORT}`);
      console.log(`📊 GraphQL endpoint: http://localhost:${PORT}/graphql`);
      console.log(`💓 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
