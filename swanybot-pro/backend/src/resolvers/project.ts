import type { Context } from '../server.js';
import { AuthenticationError, NotFoundError } from '../utils/errors.js';

export const projectResolvers = {
  Query: {
    projects: async (_: unknown, __: unknown, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      return context.prisma.project.findMany({
        where: { userId: context.user.id },
        orderBy: { updatedAt: 'desc' },
      });
    },

    project: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const project = await context.prisma.project.findUnique({
        where: { id },
      });

      if (!project) {
        throw new NotFoundError('Project not found');
      }

      if (project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to view this project');
      }

      return project;
    },

    projectStats: async (_: unknown, { projectId }: { projectId: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const project = await context.prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project || project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized');
      }

      const features = await context.prisma.feature.findMany({
        where: { projectId },
        include: {
          builds: true,
        },
      });

      const totalFeatures = features.length;
      const completedFeatures = features.filter((f) => f.status === 'completed').length;
      const pendingFeatures = features.filter((f) => f.status === 'pending').length;
      const failedFeatures = features.filter((f) => f.status === 'failed').length;

      const allBuilds = features.flatMap((f) => f.builds);
      const totalBuilds = allBuilds.length;
      const successfulBuilds = allBuilds.filter((b) => b.status === 'completed').length;

      const completedBuilds = allBuilds.filter((b) => b.duration !== null);
      const averageBuildDuration =
        completedBuilds.length > 0
          ? completedBuilds.reduce((acc, b) => acc + (b.duration || 0), 0) / completedBuilds.length
          : null;

      const totalTokensUsed = allBuilds.reduce((acc, b) => acc + (b.tokensUsed || 0), 0);

      return {
        totalFeatures,
        completedFeatures,
        pendingFeatures,
        failedFeatures,
        totalBuilds,
        successfulBuilds,
        averageBuildDuration,
        totalTokensUsed,
      };
    },
  },

  Mutation: {
    createProject: async (
      _: unknown,
      { name, description }: { name: string; description?: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      return context.prisma.project.create({
        data: {
          name,
          description,
          userId: context.user.id,
        },
      });
    },

    updateProject: async (
      _: unknown,
      { id, name, description }: { id: string; name?: string; description?: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const project = await context.prisma.project.findUnique({
        where: { id },
      });

      if (!project) {
        throw new NotFoundError('Project not found');
      }

      if (project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to update this project');
      }

      return context.prisma.project.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
        },
      });
    },

    deleteProject: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const project = await context.prisma.project.findUnique({
        where: { id },
      });

      if (!project) {
        throw new NotFoundError('Project not found');
      }

      if (project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to delete this project');
      }

      await context.prisma.project.delete({
        where: { id },
      });

      return true;
    },
  },

  Project: {
    user: async (parent: { userId: string }, _: unknown, context: Context) => {
      return context.prisma.user.findUnique({
        where: { id: parent.userId },
      });
    },

    features: async (parent: { id: string }, _: unknown, context: Context) => {
      return context.prisma.feature.findMany({
        where: { projectId: parent.id },
        orderBy: { createdAt: 'desc' },
      });
    },

    featureCount: async (parent: { id: string }, _: unknown, context: Context) => {
      return context.prisma.feature.count({
        where: { projectId: parent.id },
      });
    },
  },
};
