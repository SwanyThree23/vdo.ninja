import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/lib/use/ws';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

import { typeDefs } from './schema.js';
import { resolvers } from './resolvers/index.js';
import { authMiddleware, AuthContext } from './middleware/auth.js';
import { createRateLimiter } from './middleware/rateLimiter.js';

dotenv.config();

const prisma = new PrismaClient();

export interface Context extends AuthContext {
  prisma: PrismaClient;
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  // WebSocket server for subscriptions
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  });

  const schema = { typeDefs, resolvers };

  // Set up WebSocket server for GraphQL subscriptions
  const serverCleanup = useServer(
    {
      schema: schema as any,
      context: async (ctx) => {
        const token = ctx.connectionParams?.authorization as string | undefined;
        const authContext = await authMiddleware(token);
        return { ...authContext, prisma };
      },
    },
    wsServer
  );

  const server = new ApolloServer<Context>({
    typeDefs,
    resolvers,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
  });

  await server.start();

  // Rate limiter middleware
  const rateLimiter = createRateLimiter();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    }),
    express.json({ limit: '10mb' }),
    rateLimiter,
    expressMiddleware(server, {
      context: async ({ req }) => {
        const token = req.headers.authorization?.replace('Bearer ', '');
        const authContext = await authMiddleware(token);
        return { ...authContext, prisma };
      },
    })
  );

  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  const PORT = process.env.PORT || 4000;

  httpServer.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
    console.log(`🔌 WebSocket server ready at ws://localhost:${PORT}/graphql`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
