import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import type { Context } from '../server.js';
import { AuthenticationError, ForbiddenError } from '../utils/errors.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-min-32-chars-long';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d';

function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export const userResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }
      return context.prisma.user.findUnique({
        where: { id: context.user.id },
      });
    },

    user: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }
      return context.prisma.user.findUnique({
        where: { id },
      });
    },

    userStats: async (_: unknown, __: unknown, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const userId = context.user.id;

      const [projectCount, featureCount, buildCount, user] = await Promise.all([
        context.prisma.project.count({ where: { userId } }),
        context.prisma.feature.count({
          where: { project: { userId } },
        }),
        context.prisma.build.count({
          where: { feature: { project: { userId } } },
        }),
        context.prisma.user.findUnique({ where: { id: userId } }),
      ]);

      const creditsUsed = user ? 10 - user.credits : 0;

      return {
        totalProjects: projectCount,
        totalFeatures: featureCount,
        totalBuilds: buildCount,
        creditsUsed,
        creditsRemaining: user?.credits ?? 0,
      };
    },
  },

  Mutation: {
    register: async (
      _: unknown,
      { email, password, name }: { email: string; password: string; name: string },
      context: Context
    ) => {
      const existingUser = await context.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new ForbiddenError('Email already registered');
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await context.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
        },
      });

      const token = generateToken(user.id);

      return { token, user };
    },

    login: async (
      _: unknown,
      { email, password }: { email: string; password: string },
      context: Context
    ) => {
      const user = await context.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new AuthenticationError('Invalid email or password');
      }

      const validPassword = await bcrypt.compare(password, user.password);

      if (!validPassword) {
        throw new AuthenticationError('Invalid email or password');
      }

      const token = generateToken(user.id);

      return { token, user };
    },

    generateApiKey: async (_: unknown, __: unknown, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const apiKey = `swb_${uuidv4().replace(/-/g, '')}`;

      await context.prisma.user.update({
        where: { id: context.user.id },
        data: { apiKey },
      });

      return apiKey;
    },

    refreshToken: async (_: unknown, __: unknown, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const user = await context.prisma.user.findUnique({
        where: { id: context.user.id },
      });

      if (!user) {
        throw new AuthenticationError('User not found');
      }

      const token = generateToken(user.id);

      return { token, user };
    },

    updateProfile: async (
      _: unknown,
      { name, email }: { name?: string; email?: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      if (email) {
        const existingUser = await context.prisma.user.findUnique({
          where: { email },
        });

        if (existingUser && existingUser.id !== context.user.id) {
          throw new ForbiddenError('Email already in use');
        }
      }

      return context.prisma.user.update({
        where: { id: context.user.id },
        data: {
          ...(name && { name }),
          ...(email && { email }),
        },
      });
    },

    upgradeTier: async (_: unknown, { tier }: { tier: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const validTiers = ['free', 'pro', 'enterprise'];
      if (!validTiers.includes(tier)) {
        throw new ForbiddenError('Invalid tier');
      }

      const credits = tier === 'free' ? 10 : tier === 'pro' ? 100 : 1000;

      return context.prisma.user.update({
        where: { id: context.user.id },
        data: { tier, credits },
      });
    },
  },

  User: {
    projects: async (parent: { id: string }, _: unknown, context: Context) => {
      return context.prisma.project.findMany({
        where: { userId: parent.id },
        orderBy: { updatedAt: 'desc' },
      });
    },
  },
};
